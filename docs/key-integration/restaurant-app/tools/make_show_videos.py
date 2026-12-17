#!/usr/bin/env python3
"""Turn the restaurant's own videos into Show entries.

  python3 tools/make_show_videos.py johnnymacs path/to/video1.mov path/to/video2.mp4 [--title "Johnny talks wings"]

For each file: re-encodes to a small H.264/AAC mp4 (720 wide, CRF 30, faststart), makes a poster picture,
saves both in brands/<slug>/show/, and adds an entry to brands/<slug>/data/show.json (newest first).
Then edit the title and caption in show.json and run `python3 build.py <slug>`.
Uses only ffmpeg, already on this machine. Nothing is uploaded anywhere.
"""
import json, os, re, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def main():
    a = [x for x in sys.argv[1:]]
    title = None
    if '--title' in a:
        i = a.index('--title')
        title = a[i + 1]
        del a[i:i + 2]
    if len(a) < 2:
        raise SystemExit(__doc__)
    slug, files = a[0], a[1:]
    bdir = os.path.join(ROOT, 'brands', slug)
    if not os.path.isdir(bdir):
        raise SystemExit('no such brand: ' + slug)
    sdir = os.path.join(bdir, 'show')
    os.makedirs(sdir, exist_ok=True)
    jpath = os.path.join(bdir, 'data', 'show.json')
    items = json.load(open(jpath, encoding='utf-8')) if os.path.exists(jpath) else []
    for f in files:
        base = re.sub(r'[^a-z0-9]+', '-', os.path.splitext(os.path.basename(f))[0].lower()).strip('-') or 'video'
        vid = base + '-' + time.strftime('%y%m%d')
        mp4, jpg = os.path.join(sdir, vid + '.mp4'), os.path.join(sdir, vid + '.jpg')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f, '-vf', "scale='min(720,iw)':-2", '-c:v', 'libx264', '-preset', 'medium', '-crf', '30',
                        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', mp4], check=True)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', '1', '-i', mp4, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '5', jpg], check=True)
        items = [x for x in items if x['id'] != vid]
        items.insert(0, {'id': vid, 'title': title or base.replace('-', ' ').title(), 'caption': '', 'by': '', 'at': int(time.time() * 1000),
                         'src': 'show/' + vid + '.mp4', 'poster': 'show/' + vid + '.jpg'})
        print('added', vid, round(os.path.getsize(mp4) / 1e6, 1), 'MB')
    json.dump(items, open(jpath, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    open(jpath, 'a').write('\n')
    print('Now edit title/caption/by in', jpath, 'then: python3 build.py', slug)


if __name__ == '__main__':
    main()
