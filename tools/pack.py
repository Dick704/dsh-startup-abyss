"""Create or verify the exact offline ZIP under dist/ using a strict allowlist."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import argparse
import os
import tempfile

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / 'dist/ABYSS-R21-RC2.zip'
SUMS = ARCHIVE.with_name('SHA256SUMS.txt')
PREFIX = 'ABYSS-R21/'
FILES = [
    'README.md', 'INSTALL.md', 'THIRD-PARTY-NOTICES.md', 'LICENSE', 'package.json',
    'cordis.patch.yml', 'lib/client.js', 'lib/index.js', 'lib/splash.js',
    'lib/assets/abyss.html', 'tools/install.py',
    *(verb + ext for ext in ('.command', '.cmd', '.sh') for verb in ('Install','Uninstall')),
]

def digest(data):
    return sha256(data).hexdigest()

def contents():
    files = {}
    for name in sorted(FILES):
        p = ROOT / name
        if not p.resolve().is_relative_to(ROOT) or p.is_symlink():
            raise ValueError(name)
        b = p.read_bytes()
        if not b or any(x in b for x in (b'/Volumes/', b'/Users/', b'/private/tmp/', b'BEGIN PRIVATE KEY')):
            raise ValueError('Local or empty file ' + name)
        if name.endswith('.cmd') and (not b.isascii() or b.replace(b'\r\n',b'').count(b'\n')):
            raise ValueError('Windows launchers require ASCII + CRLF')
        if name.endswith(('.command','.sh')) and b'\r' in b:
            raise ValueError('Shell script must have LF endings')
        files[name]=b
    files['SHA256SUMS']=''.join(digest(b)+'  '+n+'\n' for n,b in files.items()).encode()
    return files

def verify(archive, files):
    with ZipFile(archive) as z:
        if z.namelist()!=[PREFIX+n for n in files] or z.testzip():
            raise ValueError('Incorrect members or failed CRC')
        for n, b in files.items():
            if z.read(PREFIX+n)!=b:
                raise ValueError('ZIP differs from source: '+n)
            if n.endswith(('.command','.sh')) and not (z.getinfo(PREFIX+n).external_attr >> 16 & 0o111):
                raise ValueError('Missing executable bit: '+n)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args=parser.parse_args()
    files=contents()
    if not args.check:
        ARCHIVE.parent.mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=ARCHIVE.parent) as tmp:
            dest=Path(tmp)/ARCHIVE.name
            with ZipFile(dest,'x') as z:
                for name,b in files.items():
                    i=ZipInfo(PREFIX+name,(2026,12,18,0,0,0))
                    i.create_system=3
                    i.external_attr=(0o100755 if name.endswith(('.command','.sh')) else 0o100644)<<16
                    z.writestr(i,b,compress_type=ZIP_DEFLATED,compresslevel=7)
            verify(dest,files)
            os.replace(dest,ARCHIVE)
            SUMS.write_bytes((digest(ARCHIVE.read_bytes())+'  '+ARCHIVE.name+'\n').encode())
    verify(ARCHIVE,files)
    actual=digest(ARCHIVE.read_bytes())+'  '+ARCHIVE.name
    if SUMS.read_text().strip()!=actual:
        raise ValueError('ZIP digest mismatch')
    print('Verified 18 members, integrity, executable bits and source parity:',actual)
if __name__=='__main__':
    main()
