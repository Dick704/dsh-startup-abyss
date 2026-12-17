"""Test the shipped bytes using the native extractor and launcher, with no real user profile."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile

if not __debug__:
    raise SystemExit("Tests require assertions")
ROOT=Path(__file__).resolve().parents[1]
ZIP=ROOT/'dist/ABYSS-R21-RC2.zip'
WIN=os.name=='nt'
MAC=sys.platform=='darwin'
suffix='.cmd' if WIN else '.command' if MAC else '.sh'
plugin='dsh-startup-abyss'
def snap(path):
    return {p.relative_to(path).as_posix():hashlib.sha256(p.read_bytes()).hexdigest()
            for p in path.rglob('*') if p.is_file()}

def check(tmp,build):
    home=tmp/'隔离 测试'
    profile=home/'profiles/desktop'
    target=profile/'node_modules'/plugin
    env={**os.environ,'DSH_HOME':str(home),'ABYSS_NO_PAUSE':'1','HOME':str(tmp),'USERPROFILE':str(tmp)}
    env.pop('ELECTRON_RUN_AS_NODE',None)
    dest=tmp/'中文 下载'
    pkg=dest/'ABYSS-R21'
    node=os.environ.get('ABYSS_TEST_NODE') or shutil.which('node')
    assert node
    def run(*argv,cwd=tmp,more=None,fail=False):
        cmd=list(map(str,argv))
        r=subprocess.run(cmd,cwd=cwd,env=dict(env,**(more or {})),stdout=subprocess.PIPE,
                         stderr=subprocess.STDOUT,timeout=75)
        out=r.stdout.decode('utf8',errors='replace')
        if bool(r.returncode)!=fail:
            raise RuntimeError((cmd,r.returncode,out[-1600:]))
        return out
    def boot(action):
        args=[node]
        more={}
        if build=='desktop':
            app=Path('/Applications/DeepSeek Harness.app/Contents')
            args=[app/'MacOS/DeepSeek Harness']
            more={'ABYSS_APP_ASAR':str(app/'Resources/app.asar'),'ELECTRON_RUN_AS_NODE':'1'}
        print(run(*args,'--expose-internals',ROOT/'tests/loader.cjs',build,action,more=more).strip(),flush=True)
    def launch(name,fail=False):
        entry=name+suffix
        if WIN:
            return run(Path(os.environ['SystemRoot'])/'System32/cmd.exe','/d','/c',entry,cwd=pkg,fail=fail)
        assert os.access(pkg/entry,os.X_OK)
        return run(pkg/entry,fail=fail)
    def python(*args):
        return run(sys.executable,'-I','-B','-X','utf8',pkg/'tools/install.py',*args)
    if WIN:
        # Avoid mixing the runner's PowerShell 7 Archive module and Windows PowerShell 5.1.
        if build=='host':
            run('powershell.exe','-NoProfile','-NonInteractive','-Command',
                "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.IO.Compression.FileSystem; "
                "[System.IO.Compression.ZipFile]::ExtractToDirectory($env:ABYSS_ZIP,$env:ABYSS_DEST)",
                more={'ABYSS_ZIP':str(ZIP),'ABYSS_DEST':str(dest)})
        else:
            dest.mkdir()
            run(Path(os.environ['SystemRoot'])/'System32/tar.exe','-xf',ZIP,cwd=dest)
    elif MAC:
        run('/usr/bin/ditto','-x','-k',ZIP,dest)
    else:
        run('unzip','-q',ZIP,'-d',dest)
    assert len(snap(pkg))==18
    assert '工作台' in launch('Install',True) and not home.exists()
    boot('init')
    initial=snap(profile)
    assert 'Self-test passed' in python('self-test')
    assert 'Preflight passed' in python('dry-run') and snap(profile)==initial
    lock=profile/'lock'
    lock.write_bytes(b'12345\n')
    assert '锁定' in launch('Install',True) and lock.read_bytes()==b'12345\n'
    lock.unlink()
    scene=pkg/'lib/assets/abyss.html'
    original=scene.read_bytes()
    scene.write_bytes(original[:256])
    assert '损坏' in launch('Install',True) and snap(profile)==initial
    scene.write_bytes(original)
    print('PASS native extraction, first-run refusal, self-test, dry-run, lock and malformed payload',flush=True)
    install=launch('Install')
    assert '安装完成' in install, install
    if build=='desktop':
        assert '自带 Python' in install
    assert json.loads(python('inspect'))['managed']
    python('verify')
    boot('on')
    installed=snap(home)
    digests=snap(target)
    assert len(digests)==10
    package=snap(pkg)
    assert all(package[n]==v for n,v in digests.items())
    source=json.loads((profile/'package.json').read_bytes())['dependencies'][plugin]
    assert source.startswith('file:')
    with tarfile.open(profile/source[5:]) as tf:
        checks={m.name[8:]:hashlib.sha256(tf.extractfile(m).read()).hexdigest() for m in tf.getmembers()}
        assert digests==checks
    assert '已验证' in launch('Install') and installed==snap(home)
    pkg=pkg.rename(tmp/'移走 安装包')
    boot('on')
    # Exercise the installed JS, not a development copy of the plugin.
    probe=tmp/'probe'
    shutil.copytree(target,probe)
    (probe/'tests').mkdir()
    shutil.copyfile(ROOT/'tests/smoke.mjs',probe/'tests/smoke.mjs')
    smoke=run(node,probe/'tests/smoke.mjs')
    assert 'PASS Abyss' in smoke
    print(smoke.strip(),flush=True)
    python('uninstall','--dry-run')
    assert snap(home)==installed
    assert '卸载完成' in launch('Uninstall')
    assert not target.exists() and snap(profile)==initial
    boot('off')
    assert '已经卸载' in launch('Uninstall')
    assert '安装完成' in launch('Install')
    boot('on')
    launch('Uninstall')
    assert snap(profile)==initial and not target.exists()
    print('PASS native install, load, repeat, moved download, private archive, rollback, reinstall:',build,suffix,flush=True)

print(sys.platform,sys.version,'zip',hashlib.sha256(ZIP.read_bytes()).hexdigest(),flush=True)
for build in (['desktop'] if '--desktop' in sys.argv else ['host','host4']):
    with tempfile.TemporaryDirectory(prefix='ab21-') as temp:
        check(Path(temp).resolve(),build)
