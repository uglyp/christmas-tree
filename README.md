# 冬夜星愿

双击 **index.html** 即可离线观看。页面包含音乐、字体、雪景和全部互动程序，无需安装 Python。默认是玫瑰初雪，也可以切换松林鎏金或冰蓝月光。

## 送出这份礼物

1. 点右下角「写祝福」，输入一句话，点「点亮祝福」。
2. 在左下角选好配色，点右上角下载按钮，选择「保存互动贺卡」。
3. 把导出的 HTML 文件发给对方，用浏览器打开即可。若聊天软件不支持打开网页文件，可直接发 MP4。

## 互动方式

- 轻点画面或按空格：星光化作爱心，再回到树上。首次许愿会开启配乐。
- 长按约 0.8 秒、点树顶或按 S：唤来驯鹿雪橇和烟花。
- 左右拖动旋转，上下拖动改变视角。按 M 开关音乐，F 切换全屏，H 隐藏或显示按钮。
- 下载菜单也能保存 PNG 或录制 12 秒动画。先打开音乐再录制即可带上伴奏。录制格式由浏览器决定，推荐使用新版 Chrome 或 Edge。

## 已导出的文件

- 冬夜星愿.mp4：30 秒，竖屏 1080 × 1920，60 帧/秒，带配乐。
- 冬夜星愿-分享版.mp4：30 秒，竖屏 720 × 1280，30 帧/秒，带配乐。
- 冬夜星愿.png：竖屏高清封面。
- src/first-snow.mp3：完整 60 秒原创流行配乐《初雪来信》。

## 打包和部署

在本目录运行 `python3 christmas_tree.py --package`（Windows 也可用 `py christmas_tree.py --package`）。只需要 Python 3 标准库。会生成 `dist/index.html` 和 `christmas-tree.zip`，任选一种部署即可。

- [Netlify Drop](https://app.netlify.com/drop)：登录后把整个 `dist` 文件夹拖入页面。发布完成后分享生成的 HTTPS 网址。
- 已有静态服务器：将 ZIP 解压到站点目录，确保 `index.html` 位于该目录顶层。服务器无需安装 Python。
- 如果想发布自己写的祝福，请在网页中「保存互动贺卡」，把下载的 HTML 改名为 `index.html`，替换 `dist` 中的同名文件后上传该目录。再次打包会恢复源码中的默认祝福。

## 重新制作

- 修改 src 下的页面、样式或脚本后，运行 `python3 christmas_tree.py --build` 重新生成 index.html。
- 需要调整编曲时，运行 `python3 src/soundtrack.py` 生成音轨和灯光时间点，再重新打包。需要 NumPy、SciPy 和 FFmpeg。
- 重新渲染带祝福的高清影片，运行 `python3 export_video.py --text '想和你一起，看每一年的初雪'`。需要 Python Playwright、Chrome、FFmpeg 和 FFprobe。此命令会更新高清 MP4 和 PNG 封面。

动画用 JavaScript 和 WebGL 2 绘制，支持 Canvas 2D 回退。英文手写字体为 Great Vibes，许可见 [OFL.txt](src/OFL.txt)。《初雪来信》使用 Nicholas Brosowsky 整理的 [tonejs-instruments 吉他单音](https://github.com/nbrosowsky/tonejs-instruments)（Karoryfer、Iowa，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)），经剪辑、移调与混音，详见[采样说明](src/samples/README.md)。
