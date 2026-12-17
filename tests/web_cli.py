"""Exercise an installed DSH CLI using an isolated temporary Web profile."""
import os, subprocess, sys, shutil, tempfile, json, re, tarfile
from pathlib import Path
if not __debug__:raise SystemExit('Tests require assertions')
root=Path(__file__).resolve().parents[1]
name='dsh-startup-abyss'
program=shutil.which('dsh')
assert program and os.name=='posix'
with tempfile.TemporaryDirectory(prefix='abyss-web-') as d:
    tmp=Path(d).resolve()
    home=tmp/'.dsh'
    env={k:v for k,v in os.environ.items() if k in ['PATH','LANG','LC_ALL','TERM','TMPDIR','SHELL','SystemRoot']}
    env.update(HOME=str(tmp),DSH_HOME=str(home),XDG_CONFIG_HOME=str(tmp/'.config'),XDG_CACHE_HOME=str(tmp/'.cache'),
               XDG_DATA_HOME=str(tmp/'.local/share'),CI='true',NO_COLOR='1')
    def run(*args):
        r=subprocess.run([program,*args],env=env,cwd=tmp,timeout=115,capture_output=True)
        out=r.stdout.decode('utf-8','replace')
        if r.returncode:
            raise RuntimeError((args,r.returncode,(out+r.stderr.decode('utf-8','replace'))[-1200:]))
        return out
    def plugin(*args):
        return run('plugin','--profile','web',*args)
    def count():
        text=run('--profile','web','--dump-config')
        assert text.strip()
        return len(re.findall(r'["\x27]?name["\x27]?\s*:\s*["\x27]?dsh-startup-abyss\b',text))
    package=root/'dist/ABYSS-R21-Web-RC2.tgz'
    private=tmp/'本地 安装包'/package.name
    private.parent.mkdir()
    shutil.copyfile(package,private)
    print('DSH CLI',run('--version').strip()[:100],flush=True)
    plugin('add',str(private))
    profile=home/'profiles/web'
    module=profile/'node_modules'/name
    bundles=json.loads((profile/'package.json').read_bytes())['dsh']['profile']['bundles']
    assert bundles.count(name)==1
    with tarfile.open(private,'r:gz') as tf:
        assert len(tf.getmembers())==10
        for entry in tf:
            assert (module/entry.name[8:]).read_bytes()==tf.extractfile(entry).read()
    entries=count()
    assert entries==1,entries
    print('PASS Web CLI add, 10 installed files and one configured plugin',flush=True)
    plugin('remove',name)
    assert count()==0 and not module.exists() and not module.is_symlink()
    assert not (home/'profiles/desktop').exists()
    print('PASS Web CLI remove, desktop untouched',flush=True)
