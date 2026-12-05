#!/usr/bin/env python3
"""Publish one verified GitHub commit, retaining the complete previous web root."""
import argparse
import datetime
import hashlib
import io
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tarfile
import urllib.request

parser = argparse.ArgumentParser()
parser.add_argument('commit', help='Full 40-character commit SHA to deploy')
args = parser.parse_args()
assert re.fullmatch('[0-9a-f]{40}', args.commit), 'A full commit SHA is required'
root = Path('/var/www/my-site')
repo = Path('/var/repo/portfolio-site.git')
config = subprocess.run(['nginx', '-T'], check=True, capture_output=True, text=True).stdout
assert 'jiangtingting.xin' in config, 'Expected domain not found in Nginx'
assert re.search(r'\broot\s+/var/www/my-site\s*;', config), 'Unexpected web root'
assert root.is_dir(), 'Existing web root is missing'
stage = root.parent / ('.portfolio-stage-' + args.commit[:12])
assert not stage.exists(), 'Stage already exists; inspect it before retrying'
stage.mkdir(mode=0o755)
try:
    # Reuse existing Git objects where possible; no SSH access or new keys needed.
    if repo.is_dir():
        subprocess.run(['git', '--git-dir='+str(repo), 'fetch', '--no-tags',
                        'https://github.com/Jungle225TT/portfolio-site.git', 'main'], check=True)
        subprocess.run(['git', '--git-dir='+str(repo), 'cat-file', '-e', args.commit+'^{commit}'], check=True)
        archive = subprocess.run(['git', '--git-dir='+str(repo), 'archive', args.commit], check=True, capture_output=True).stdout
        strip = 0
    else:
        url = 'https://codeload.github.com/Jungle225TT/portfolio-site/tar.gz/' + args.commit
        with urllib.request.urlopen(url, timeout=180) as response:
            archive = response.read()
        strip = 1
    with tarfile.open(fileobj=io.BytesIO(archive), mode='r:*') as bundle:
        for member in bundle.getmembers():
            parts = Path(member.name).parts[strip:]
            if not parts:
                continue
            assert '..' not in parts and not Path(*parts).is_absolute(), 'Unsafe archive path'
            assert not member.issym() and not member.islnk(), 'Unexpected archive symlink'
            target = stage.joinpath(*parts)
            if member.isdir():
                target.mkdir(parents=True, exist_ok=True, mode=0o755)
            elif member.isfile():
                target.parent.mkdir(parents=True, exist_ok=True, mode=0o755)
                with bundle.extractfile(member) as source, target.open('wb') as output:
                    shutil.copyfileobj(source, output)
                target.chmod(0o644)
    subprocess.run(['python3', str(stage / 'scripts/check-site.py')], check=True)
    # Verify the release matches its committed runtime file manifest.
    manifest = json.loads((stage / 'release-manifest.json').read_text())
    for relative, digest in manifest['files'].items():
        assert hashlib.sha256((stage / relative).read_bytes()).hexdigest() == digest, relative
    (stage / 'version.json').write_text(json.dumps({'commit': args.commit, 'released_at': datetime.datetime.now(datetime.timezone.utc).isoformat()})+'\n')
    (stage / 'version.json').chmod(0o644)
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    backup = root.parent / ('my-site.backup-' + stamp)
    assert not backup.exists()
    os.rename(root, backup)
    try:
        os.rename(stage, root)
    except BaseException:
        os.rename(backup, root)
        raise
    print(json.dumps({'status': 'published', 'commit': args.commit, 'root': str(root),
                      'backup': str(backup), 'verified_files': len(manifest['files'])}))
except BaseException:
    print('Deployment failed. Any stage directory is retained for inspection:', stage)
    raise
