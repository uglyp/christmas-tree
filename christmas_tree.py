"""生成独立的星愿圣诞树网页，可直接双击打开。"""
from base64 import b64encode
from pathlib import Path
from argparse import ArgumentParser
from zipfile import ZIP_DEFLATED, ZipFile
import webbrowser

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
OUTPUT = ROOT / 'index.html'


def build():
    """把景物、字体、样式及动画程序一起打包，避免运行时的网络请求。"""
    html = (SRC / 'page.html').read_text(encoding='utf8')
    for name in ['style.css', 'renderer.js', 'scene.js', 'tree.js', 'music.js', 'cues.json',
                 'magic.js', 'ornaments.js', 'companion-art.js', 'companions.js',
                 'effects.js', 'controls.js', 'OFL.txt']:
        html = html.replace(f'{{{{{name}}}}}', (SRC/name).read_text(encoding='utf8').strip())
    for name in ['winter.webp', 'winter-tall.webp', 'GreatVibes.ttf', 'first-snow.mp3',
                 'charms.svg']:
        html = html.replace(f'{{{{{name}}}}}', b64encode((SRC/name).read_bytes()).decode('ascii'))
    OUTPUT.write_text(html, encoding='utf8')


def package():
    deploy_dir = ROOT / 'dist'
    deploy_dir.mkdir(exist_ok=True)
    entry = deploy_dir / OUTPUT.name
    entry.write_bytes(OUTPUT.read_bytes())
    archive = ROOT / 'christmas-tree.zip'
    with ZipFile(archive, 'w', compression=ZIP_DEFLATED) as bundle:
        bundle.write(entry, arcname=entry.name)
    print(f'部署目录：{deploy_dir}\n部署压缩包：{archive}')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--build', action='store_true', help='只打包网页')
    parser.add_argument('--package', action='store_true', help='生成静态站点目录和部署压缩包')
    args = parser.parse_args()
    build()
    if args.package:
        package()
    elif not args.build:
        webbrowser.open(OUTPUT.as_uri())
