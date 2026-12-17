"""Produce a Web-profile tarball from the exact desktop runtime. No user configuration."""
import argparse, gzip, hashlib, io, os, tarfile, tempfile, zipfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
folder=root/'dist'
web=folder/'ABYSS-R21-Web-RC2.tgz'
desktop=folder/'ABYSS-R21-RC2.zip'
sums=folder/'WEB-SHA256SUMS.txt'
names=['package.json','cordis.patch.yml','lib/client.js','lib/index.js','lib/splash.js',
       'lib/assets/abyss.html','README.md','INSTALL.md','THIRD-PARTY-NOTICES.md','LICENSE']
def build_or_check(check):
    with zipfile.ZipFile(desktop) as archive:
        files={'package/'+name:archive.read('ABYSS-R21/'+name) for name in names}
    if not check:
        with tempfile.TemporaryDirectory(dir=folder) as d:
            tmp=Path(d)/web.name
            with tmp.open('xb') as raw, gzip.GzipFile(filename='',mode='wb',fileobj=raw,mtime=0,compresslevel=7) as gz:
                with tarfile.open(fileobj=gz,mode='w|',format=tarfile.USTAR_FORMAT) as tf:
                    for name,data in sorted(files.items()):
                        info=tarfile.TarInfo(name)
                        info.size=len(data)
                        tf.addfile(info,io.BytesIO(data))
            os.replace(tmp,web)
    with tarfile.open(web,'r:gz') as tf:
        if tf.getnames()!=sorted(files) or any(not m.isfile() or tf.extractfile(m).read()!=files[m.name] for m in tf):
            raise ValueError('Web package differs from the desktop runtime')
    line=hashlib.sha256(web.read_bytes()).hexdigest()+'  '+web.name+'\n'
    if not check:sums.write_bytes(line.encode())
    if sums.read_bytes()!=line.encode():raise ValueError('Web checksum mismatch')
    print('PASS 10 Web files, SHA-256',line.strip())
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    build_or_check(parser.parse_args().check)
