#!/usr/bin/env python3
"""Offline installer for a single DSH desktop profile. Standard library only."""
import argparse
import contextlib
import hashlib
import io
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import tarfile
import tempfile
import time
import uuid

if os.name == 'nt':
    import csv
    import ctypes
    from ctypes import wintypes
else:
    import fcntl

ROOT = Path(__file__).resolve().parents[1]
NAME = 'dsh-startup-abyss'
LEGACY = 'dsh-startup-jarvis'
FILES = ('package.json', 'cordis.patch.yml', 'lib/index.js', 'lib/client.js',
         'lib/splash.js', 'lib/assets/abyss.html', 'LICENSE', 'README.md',
         'THIRD-PARTY-NOTICES.md', 'INSTALL.md')
PACKAGE, PATCH = FILES[:2]
EXPECTED_PATCH = '- insert:\n    - id: ' + NAME + '\n      name: ' + NAME


def check(test, why):
    if not test:
        raise RuntimeError(why)


def encode(obj):
    return (json.dumps(obj, ensure_ascii=False, indent=2, allow_nan=False) + '\n').encode()


def parse(data):
    def unique(pairs):
        check(len(dict(pairs)) == len(pairs), 'JSON contains duplicate keys')
        return dict(pairs)
    return json.loads(data, object_pairs_hook=unique)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def entry(path):
    # On Windows a directory junction can redirect writes without being a symlink.
    info = path.lstat()
    check(not stat.S_ISLNK(info.st_mode) and
          not (getattr(info, 'st_file_attributes', 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT),
          'Refusing symlink or reparse point: ' + str(path))
    return info


def require_dir(folder):
    check(stat.S_ISDIR(entry(folder).st_mode), 'Expected a real directory: ' + str(folder))


def exists(path):
    try:
        entry(path)
        return True
    except FileNotFoundError:
        return False


def read(path, optional=False):
    if optional and not exists(path):
        return None
    info = entry(path)
    check(stat.S_ISREG(info.st_mode), 'Not a regular file: ' + str(path))
    flags = os.O_RDONLY | (os.O_BINARY if os.name == 'nt' else os.O_NOFOLLOW)
    with os.fdopen(os.open(path, flags), 'rb') as stream:
        check(os.path.samestat(info, os.fstat(stream.fileno())), 'File changed while opening: ' + str(path))
        return stream.read()


def create(path, data):
    with path.open('xb') as out:
        out.write(data)
        out.flush()
        os.fsync(out.fileno())


def replace(path, before, after):
    if before == after:
        return
    check(read(path, True) == before, 'Concurrent change: ' + str(path))
    mode = stat.S_IMODE(path.stat().st_mode) if before is not None else 0o600
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as out:
        tmp = Path(out.name)
        try:
            out.write(after)
            out.flush()
            if os.name != 'nt':
                os.fchmod(out.fileno(), mode)
            os.fsync(out.fileno())
            out.close()
            check(read(path, True) == before, 'Concurrent change: ' + str(path))
            os.replace(tmp, path)
        finally:
            tmp.unlink(missing_ok=True)


def bundle(root):
    for folder in (root, root / 'lib', root / 'lib/assets'):
        require_dir(folder)
    files = {name: read(root / name) for name in FILES}
    check(all(files.values()), 'Incomplete package. Use a built release.')
    meta = parse(files[PACKAGE])
    check(meta['name'] == NAME and meta['type'] == 'module'
          and meta['exports']['.'] == './lib/index.js'
          and meta['exports']['./client'] == './lib/client.js'
          and meta['exports']['./package.json'] == './package.json'
          and meta['dsh']['bundle']['patch'] == './cordis.patch.yml'
          and meta['dsh']['client']['platform'] == 'web', 'Invalid DSH entry points')
    patch = files[PATCH].decode().replace('\r\n', '\n').strip()
    check(patch == EXPECTED_PATCH, 'Unexpected bundle patch')
    return files


def archive(path, files):
    # Give pnpm a stable, local file: source even after the download is moved.
    with tarfile.open(path, 'x:gz', compresslevel=1) as tg:
        for name, data in files.items():
            info = tarfile.TarInfo('package/' + name)
            info.size = len(data)
            tg.addfile(info, io.BytesIO(data))


def hashes(files):
    return {name: sha(data) for name, data in files.items()}


def registry(data):
    doc = parse(data)
    active = doc['dsh']['profile']['bundles']
    deps = doc.setdefault('dependencies', {})
    check(isinstance(active, list) and all(isinstance(n, str) for n in active)
          and isinstance(deps, dict), 'Unsupported desktop package.json')
    return doc, active, deps


def unselect(before, after, current):
    """Retain subsequent, unrelated package.json edits if our entries are intact."""
    if current in (before, after):
        return before
    message = 'Startup registration changed. Compare package.json with the private backup.'
    try:
        _, old, prior = registry(before)
        _, _, installed = registry(after)
        live, active, deps = registry(current)
    except (KeyError, ValueError, TypeError, AttributeError) as exc:
        raise RuntimeError(message) from exc
    check(deps.get(LEGACY) == prior.get(LEGACY), message)
    if NAME not in deps and NAME not in active and active.count(LEGACY) == old.count(LEGACY):
        return current  # Already reverted during an interrupted restore.
    check(deps.get(NAME) == installed[NAME] and active.count(NAME) == 1 and LEGACY not in active, message)
    if LEGACY in old:
        active[active.index(NAME)] = LEGACY
    else:
        active.remove(NAME)
    del deps[NAME]
    if not deps and 'dependencies' not in parse(before):
        del live['dependencies']
    return encode(live)


def without_legacy(data):
    """Only mask a complete, isolated manual Jarvis insert. Never reserialize YAML."""
    if data is None:
        return None
    text = data.decode()
    pattern = (r'(?m)^- insert:[ \t]*\r?\n    - id: dsh-startup-jarvis[ \t]*\r?\n'
               r'      name: dsh-startup-jarvis[ \t]*(?:\r?\n|\Z)(?=- |\Z)')
    def mask(match):
        return ''.join('# Abyss disabled ' + line for line in match[0].splitlines(True))
    text = re.sub(pattern, mask, text)
    for line in text.splitlines():
        if not line.lstrip().startswith('#'):
            check(LEGACY not in line and NAME not in line, 'Cannot safely merge a custom startup patch')
    return text.encode()


def desktop_running():
    # The dsh wrapper may run cli.js under the desktop executable in Node mode.
    cli = b'/@deepseek-ai/dsh-desktop-host/lib/cli.js'
    if sys.platform == 'darwin':
        result = subprocess.run(['/usr/bin/pgrep', '-fl', r'^/.*/DeepSeek Harness\.app/Contents/MacOS/'],
                                stdout=subprocess.PIPE)
        check(result.returncode in (0, 1), '无法检查 DeepSeek Harness 进程。')
        return any(cli not in line for line in result.stdout.splitlines())
    # Match desktop binaries, not the standalone dsh CLI or terminal command text.
    names = {'deepseek harness', 'deepseek-harness', 'deepseekharness'}
    if os.name == 'nt':
        tasklist = Path(os.environ['SystemRoot']) / 'System32/tasklist.exe'
        result = subprocess.run([str(tasklist), '/FO', 'CSV', '/NH'], stdout=subprocess.PIPE, timeout=15)
        check(result.returncode == 0 and result.stdout.strip(), '无法检查 Windows 进程。')
        rows = csv.reader(io.StringIO(result.stdout.decode('mbcs', errors='replace')))
        return any(row and row[0].casefold() in {n + '.exe' for n in names} for row in rows)
    check(sys.platform.startswith('linux') and Path('/proc/self').is_dir(),
          'Linux 进程检查需要 /proc。')
    for pid in Path('/proc').iterdir():
        if not pid.name.isdecimal():
            continue
        try:
            if pid.stat().st_uid != os.getuid():
                continue
            exe = Path(os.readlink(pid / 'exe')).name.removesuffix(' (deleted)')
        except (FileNotFoundError, PermissionError, ProcessLookupError):
            continue
        if exe.casefold() in names:
            try:
                args = (pid / 'cmdline').read_bytes().split(b'\0')
            except (FileNotFoundError, ProcessLookupError):
                continue
            if not any(arg.endswith(cli) for arg in args[1:3]):
                return True
    return False


def idle():
    check(not desktop_running(), '请完全退出 DeepSeek Harness（包括后台或托盘进程）后再试。')


@contextlib.contextmanager
def desktop_lock(profile):
    """Use the same exclusive PID record as Harness's desktop project manager."""
    lock = profile / 'lock'
    try:
        handle = lock.open('xb')
    except FileExistsError as exc:
        raise RuntimeError('桌面配置已锁定，请等待宿主操作完成，完全退出后重试。') from exc
    with handle:
        original = os.fstat(handle.fileno())
        try:
            handle.write(f'{os.getpid()}\n'.encode('ascii'))
            handle.flush()
            os.fsync(handle.fileno())
            yield
        finally:
            handle.close()
            if exists(lock) and os.path.samestat(original, entry(lock)):
                lock.unlink()


@contextlib.contextmanager
def profile_lock(profile):
    if os.name == 'nt':
        # A named mutex needs no lock file and disappears when the last handle closes.
        kernel = ctypes.WinDLL('kernel32', use_last_error=True)
        create_mutex = kernel.CreateMutexW
        create_mutex.argtypes = (wintypes.LPVOID, wintypes.BOOL, wintypes.LPCWSTR)
        create_mutex.restype = wintypes.HANDLE
        close = kernel.CloseHandle
        close.argtypes = (wintypes.HANDLE,)
        close.restype = wintypes.BOOL
        key = sha(os.fsencode(os.path.normcase(profile.resolve(strict=True))))
        ctypes.set_last_error(0)
        handle = create_mutex(None, False, 'Global\\DSH-Abyss-' + key)
        error = ctypes.get_last_error()
        if not handle:
            raise ctypes.WinError(error)
        try:
            check(error != 183, '该配置已有安装或恢复操作正在运行。')  # ERROR_ALREADY_EXISTS
            yield
        finally:
            close(handle)
    else:
        fd = os.open(profile, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
            yield
        finally:
            os.close(fd)


class Installer:
    def __init__(self, home, root=ROOT, guard=idle):
        self.home = home.absolute()
        self.root = root
        self.guard = guard
        self.profile = self.home / 'profiles/desktop'
        self.modules = self.profile / 'node_modules'
        self.target = self.modules / NAME
        self.store = self.home / 'backups' / NAME
        self.active = self.store / 'active'
        for d in (self.home, self.home / 'profiles', self.profile):
            require_dir(d)
        for d in (self.modules, self.home / 'backups', self.store):
            if exists(d):
                require_dir(d)

    def status(self):
        data = read(self.profile / PACKAGE)
        _, active, deps = registry(data)
        return {'profile': str(self.profile), 'abyss_enabled': NAME in active,
                'abyss_registered': NAME in deps, 'jarvis_enabled': LEGACY in active,
                'managed': exists(self.active), 'bundle_present': exists(self.target)}

    def plan(self, token):
        old = {n: read(self.profile / n, n == PATCH) for n in (PACKAGE, PATCH)}
        doc, active, deps = registry(old[PACKAGE])
        check(NAME not in active and NAME not in deps and not exists(self.target),
              'Existing unmanaged Abyss installation. No files replaced.')
        check(active.count(LEGACY) <= 1, 'Duplicate Jarvis registrations')
        check(not any(k != LEGACY and k.startswith('dsh-startup-') for k in active),
              'Another startup bundle is enabled. Disable it first.')
        home_patch = read(self.home / PATCH, True)
        check(without_legacy(home_patch) == home_patch, 'Home-wide startup patch is outside this profile')
        if LEGACY in active:
            active[active.index(LEGACY)] = NAME
        else:
            active.append(NAME)
        deps[NAME] = 'file:../../backups/' + NAME + '/' + token + '/bundle.tgz'
        new = {PACKAGE: encode(doc), PATCH: without_legacy(old[PATCH])}
        return {k: (old[k], new[k]) for k in old if old[k] != new[k]}

    def snapshot(self, token, edits, files):
        for d in (self.home / 'backups', self.store):
            d.mkdir(mode=0o700, exist_ok=True)
            require_dir(d)
        folder = self.store / token
        folder.mkdir(mode=0o700)
        stage = folder / 'staged'
        (stage / 'lib/assets').mkdir(parents=True)
        for k, data in files.items():
            create(stage / k, data)
        archive(folder / 'bundle.tgz', files)
        check(hashes(bundle(stage)) == hashes(files), 'Staging verification failed')
        records = {}
        for name, pair in edits.items():
            for prefix, data in zip(('before-', 'after-'), pair):
                create(folder / (prefix + name), data)
                check(read(folder / (prefix + name)) == data, 'Backup verification failed')
            records[name] = [sha(b) for b in pair]
        meta = encode({'edits': records, 'files': hashes(files), 'archive': sha(read(folder / 'bundle.tgz'))})
        create(folder / 'record.json', meta)
        create(self.active, encode({'id': token, 'digest': sha(meta)}))
        return folder, parse(meta)

    def load(self):
        ref = parse(read(self.active))
        check(re.fullmatch(r'[0-9]{8}-[0-9]{6}-[0-9a-f]{12}', ref['id']), 'Invalid backup ID')
        folder = self.store / ref['id']
        require_dir(folder)
        data = read(folder / 'record.json')
        check(sha(data) == ref['digest'], 'Backup record changed')
        meta = parse(data)
        check(set(meta['edits']) in ({PACKAGE}, {PACKAGE, PATCH}), 'Invalid backup inventory')
        edits = {}
        for k, digests in meta['edits'].items():
            pair = tuple(read(folder / (prefix + k)) for prefix in ('before-', 'after-'))
            check([sha(b) for b in pair] == digests, 'Backup changed: ' + k)
            edits[k] = pair
        return folder, meta, edits

    def verify(self):
        check(exists(self.active), 'No managed installation found')
        folder, meta, edits = self.load()
        check(hashes(bundle(self.target)) == meta['files'], 'Installed Abyss files changed')
        check(sha(read(folder / 'bundle.tgz')) == meta['archive'], 'Local archive changed')
        _, active, deps = registry(read(self.profile / PACKAGE))
        _, _, wanted = registry(edits[PACKAGE][1])
        check(active.count(NAME) == 1 and LEGACY not in active and deps.get(NAME) == wanted[NAME],
              'The selected bundle or dependency changed')
        for path in (self.profile / PATCH, self.home / PATCH):
            raw = read(path, True)
            check(without_legacy(raw) == raw, 'A second startup entry was added')
        print('已验证插件文件、客户端入口、插件注册与备份。')

    def restore(self, dry=False):
        if not exists(self.active):
            r = self.status()
            check(not (r['abyss_enabled'] or r['abyss_registered'] or r['bundle_present']),
                  'Unmanaged Abyss installation. No files changed.')
            print('已经卸载，无需重复操作。')
            return
        folder, meta, edits = self.load()
        # A crash can leave some profile files at either recorded revision.
        # Unrelated manifest edits survive. Never guess at a user-edited YAML patch.
        undo = {}
        for name, (before, after) in edits.items():
            current = read(self.profile / name)
            if name == PACKAGE:
                before = unselect(before, after, current)
            elif current != before:
                check(current == after, 'Profile changed since install. Compare private backup: ' + str(folder))
            undo[name] = (current, before)
        target_present = exists(self.target)
        if target_present:
            require_dir(self.target)
            check(not exists(folder / 'removed'), 'Archive already occupied: ' + str(folder))
            check(sha(read(self.target / PACKAGE)) == meta['files'][PACKAGE],
                  'Plugin ownership changed. Review backup: ' + str(folder))
        check(not exists(folder / 'restored'), 'Backup already closed')
        if dry:
            print('Can restore from', folder)
            return
        self.guard()
        for name, pair in undo.items():
            replace(self.profile / name, *pair)
        if target_present:
            self.target.rename(folder / 'removed')
        for name, (_, before) in undo.items():
            check(read(self.profile / name) == before, 'Profile restore incomplete')
        check(not exists(self.target), 'Plugin directory not archived')
        self.active.rename(folder / 'restored')
        print('卸载完成，已恢复配置。私人备份保留在', folder)

    def install(self, dry=False):
        files = bundle(self.root)
        if exists(self.active):
            self.verify()
            check(hashes(files) == self.load()[1]['files'], 'Uninstall before installing another build.')
            return
        token = time.strftime('%Y%m%d-%H%M%S-') + uuid.uuid4().hex[:12]
        edits = self.plan(token)
        if dry:
            print('Preflight passed. No files written. Planned profile edits:', ', '.join(edits))
            return
        self.guard()
        folder, _ = self.snapshot(token, edits, files)
        print('Private backup:', folder)
        try:
            self.guard()
            self.modules.mkdir(mode=0o700, exist_ok=True)
            require_dir(self.modules)
            check(not exists(self.target), 'Target appeared during installation')
            (folder / 'staged').rename(self.target)
            # The package selection is published last.
            for name in (PATCH, PACKAGE):
                if name in edits:
                    replace(self.profile / name, *edits[name])
            self.verify()
        except BaseException:
            print('Installation interrupted. Checking rollback state.', file=sys.stderr)
            self.restore()
            raise
        print('安装完成。请重新打开 DeepSeek Harness。')

    def run(self, action, dry):
        with profile_lock(self.profile):
            restoring = action in ('uninstall', 'restore')
            writing = not dry and ((restoring and exists(self.active))
                                   or (action == 'install' and not exists(self.active)))
            if writing:
                self.guard()
                with desktop_lock(self.profile):
                    return self.restore() if restoring else self.install()
            if action == 'inspect':
                print(json.dumps(self.status(), indent=2))
            elif action == 'verify':
                self.verify()
            elif action in ('uninstall', 'restore'):
                self.restore(dry)
            else:
                self.install(dry or action == 'dry-run')


def self_test():
    # No installed profile, running client, release assets or network required.
    with tempfile.TemporaryDirectory(prefix='abyss-test-') as tmp:
        base = Path(tmp).resolve()
        src = base / 'fixture'
        (src / 'lib/assets').mkdir(parents=True)
        for name in FILES:
            create(src / name, read(ROOT / name) if name in (PACKAGE, PATCH) else b'fixture: ' + name.encode())

        def fixture(name, legacy=True, patch=b'- id: user-settings\n'):
            home = base / name
            app = home / 'profiles/desktop'
            previous = app / 'node_modules' / LEGACY
            app.mkdir(parents=True)
            if legacy is not None:
                previous.mkdir(parents=True)
                create(previous / 'keep', b'Existing R20 content')
            active = ['first', LEGACY, 'last'] if legacy else ['first', 'last']
            obj = {'name': 'fixture', 'private': True,
                   'dsh': {'profile': {'bundles': active}}}
            if legacy is not None:
                obj['dependencies'] = {LEGACY: 'file:legacy.tgz'}
            create(app / PACKAGE, json.dumps(obj).encode())
            if patch is not None:
                create(app / PATCH, patch)
            return Installer(home, src, lambda: None)

        def expected_failure(fn):
            try:
                fn()
            except (RuntimeError, OSError):
                return
            raise AssertionError('Operation should have been refused')

        legacy_insert = EXPECTED_PATCH.replace(NAME, LEGACY).encode() + b'\n'
        for label, enabled, patch in [('selected', True, b'# user patch\n'), ('clean', None, None),
                                      ('disabled', False, None),
                                      ('manual', False, legacy_insert)]:
            app = fixture(label, enabled, patch)
            before = read(app.profile / PACKAGE)
            app.run('dry-run', False)
            assert not app.store.exists() and read(app.profile / PACKAGE) == before
            app.run('install', False)
            app.run('install', False)
            app.run('verify', False)
            _, active, deps = registry(read(app.profile / PACKAGE))
            assert active == (['first', NAME, 'last'] if enabled else ['first', 'last', NAME])
            assert deps.get(LEGACY) == (None if enabled is None else 'file:legacy.tgz')
            with tarfile.open(app.profile / deps[NAME][5:]) as tg:
                assert set(tg.getnames()) == {'package/' + key for key in FILES}
            app.run('restore', True)
            assert app.target.exists()
            app.run('uninstall', False)
            app.run('uninstall', False)
            assert read(app.profile / PACKAGE) == before and read(app.profile / PATCH, True) == patch
            if enabled is not None:
                assert read(app.modules / LEGACY / 'keep') == b'Existing R20 content'
            assert not app.target.exists()

        app = fixture('中文 帐户', False, legacy_insert.replace(b'\n', b'\r\n'))
        with profile_lock(app.profile):
            expected_failure(lambda: app.run('install', False))
            assert not app.store.exists()
        lock = app.profile / 'lock'
        with desktop_lock(app.profile):
            expected_failure(lambda: app.run('install', False))
            assert read(lock) == f'{os.getpid()}\n'.encode() and not app.store.exists()
        assert not lock.exists()
        app.run('install', False)
        app.run('uninstall', False)
        assert read(app.profile / PATCH) == legacy_insert.replace(b'\n', b'\r\n')
        app = fixture('external')
        app.target.mkdir()
        expected_failure(app.install)
        app = fixture('symlink')
        if os.name == 'nt':
            # A junction on NTFS needs no developer mode or administrator account.
            cmd = Path(os.environ['SystemRoot']) / 'System32/cmd.exe'
            result = subprocess.run([str(cmd), '/d', '/c', 'mklink', '/J',
                                     str(app.target.relative_to(base)), 'fixture'],
                                    cwd=base, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
            check(result.returncode == 0, 'Windows self-test needs a temporary directory supporting junctions.')
        else:
            app.target.symlink_to(src, target_is_directory=True)
        expected_failure(lambda: exists(app.target))
        expected_failure(app.install)
        app = fixture('mixed', False, legacy_insert + b'      config: {}\n')
        expected_failure(app.install)
        app = fixture('drift')
        app.install()
        previous = read(app.profile / PACKAGE)
        replace(app.profile / PACKAGE, previous, b'{}')
        expected_failure(app.restore)
        assert read(app.profile / PACKAGE) == b'{}'
        replace(app.profile / PACKAGE, b'{}', previous)
        (app.target / 'lib/index.js').write_bytes(b'changed')
        expected_failure(app.verify)
        app.restore()
        assert any(read(p) == b'changed' for p in app.store.glob('*/removed/lib/index.js'))
        app = fixture('later-package')
        app.install()
        data = read(app.profile / PACKAGE)
        doc, active, deps = registry(data)
        active.append('later')
        deps['later'] = '1.1.0'
        replace(app.profile / PACKAGE, data, encode(doc))
        app.restore()
        _, active, deps = registry(read(app.profile / PACKAGE))
        assert active == ['first', LEGACY, 'last', 'later'] and deps['later'] == '1.1.0'
        assert NAME not in deps
        app = fixture('rollback')
        before = read(app.profile / PACKAGE)
        def fail():
            raise RuntimeError('Injected verification failure')
        app.verify = fail
        expected_failure(lambda: app.run('install', False))
        assert read(app.profile / PACKAGE) == before and not app.target.exists() and not app.active.exists()
        assert not (app.profile / 'lock').exists()


def check_distribution():
    # Verify against the release manifest, not a digest computed from the possibly damaged copy.
    manifest = ROOT / 'SHA256SUMS'
    check(exists(manifest), '缺少 SHA256SUMS。请重新完整解压安装包。')
    expected = set(FILES) | {'Install.command', 'Uninstall.command', 'tools/install.py',
                             'Install.cmd', 'Uninstall.cmd', 'Install.sh', 'Uninstall.sh'}
    for line in read(manifest).decode('utf8').splitlines():
        digest, _, rel = line.partition('  ')
        check(rel in expected and re.fullmatch('[a-f0-9]{64}', digest), '安装包校验清单不完整。')
        expected.remove(rel)
        check(sha(read(ROOT / rel)) == digest, '安装包文件损坏或已被更改，请重新获取：' + rel)
    check(not expected, '安装包校验清单缺少文件。')


def main():
    parser = argparse.ArgumentParser(description='Local DeepSeek Harness desktop installer for Abyss')
    parser.add_argument('action', choices=('inspect', 'dry-run', 'install', 'verify',
                                           'uninstall', 'restore', 'self-test'))
    parser.add_argument('--dry-run', action='store_true', help='Validate without writing')
    parser.add_argument('--dsh-home', type=Path, help='DSH home containing profiles/desktop')
    args = parser.parse_args()
    os.umask(0o077)
    if args.action == 'self-test':
        check(__debug__, 'Run self-test without -O')
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            self_test()
        print('Self-test passed: isolated profiles, repeat install and restore, conflicts, edits and rollback.')
        return
    home = args.dsh_home or Path(os.environ.get('DSH_HOME') or (Path.home() / '.dsh'))
    home = home.expanduser()
    check(home.is_absolute(), 'Use an absolute DSH home path')
    if args.action in ('install', 'dry-run'):
        check_distribution()
    profile = home / 'profiles/desktop'
    check((profile / PACKAGE).is_file(),
          '尚未找到桌面配置。请打开 DeepSeek Harness 至工作台，完全退出后重试。自定义配置请核对 DSH_HOME。')
    Installer(home).run(args.action, args.dry_run)


if __name__ == '__main__':
    if os.name == 'nt':
        for stream in (sys.stdout, sys.stderr):
            stream.reconfigure(encoding='utf-8', errors='backslashreplace')
    try:
        main()
    except (OSError, RuntimeError, ValueError, KeyError, TypeError, tarfile.TarError,
            subprocess.SubprocessError) as exc:
        sys.exit('操作停止：' + str(exc))
