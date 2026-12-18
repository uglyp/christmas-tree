# 轩的圣诞夜

双击 **index.html** 即可离线观看。页面包含插画、音乐、字体、雪景和全部互动程序，无需安装 Python。默认是玫瑰初雪，也可以切换松林鎏金或冰蓝月光。

轻点 Hello Kitty，爱心会从礼物的蝴蝶结里飘出来。点邦尼兔，冰面会亮起三支小蜡烛。点美乐蒂，她的风车会卷起一阵花瓣。三种特效都留在场景里，也可以用 Tab 选中角色后按回车或空格触发。

分享链接时可以在网址后加上 `?n=小雨`，页头和浏览器标题就会显示「小雨的圣诞夜」。没有提供名字时显示「轩的圣诞夜」。

## 送出这份礼物

1. 点右下角「写祝福」，输入一句话，点「点亮祝福」。
2. 在左下角选好配色，点右上角下载按钮，选择「保存互动贺卡」。
3. 把导出的 HTML 文件发给对方，用浏览器打开即可。若聊天软件不支持网页文件，可先发送 PNG 图片。

## 互动方式

- 轻点树或空白处，触点会亮起一簇烛光和爱心，树上的星光聚成一颗大爱心，再回到枝头。动画中也可以继续点亮指尖。按空格同样能许愿，首次许愿会开启配乐。
- 长按约 0.8 秒、点树顶或按 S：唤来驯鹿雪橇和烟花。
- 左右拖动旋转，上下拖动改变视角。按 M 开关音乐，F 切换全屏，H 隐藏或显示按钮。
- 保存图片可将三个角色当下的动作和雪景一起存为 PNG。录制圣诞树可保存 12 秒动画，先打开音乐再录制即可带上伴奏。录制格式由浏览器决定，推荐使用新版 Chrome 或 Edge。

## 打包和部署

在本目录运行 `python3 christmas_tree.py --package`（Windows 也可用 `py christmas_tree.py --package`）。只需要 Python 3 标准库。会生成 `dist/index.html` 和 `christmas-tree.zip`，任选一种部署即可。

- GitHub Pages：在仓库的 Settings → Pages 中选择「Deploy from a branch」，将分支设为 `main`，目录设为 `/ (root)`，保存后使用页面给出的网址。
- [Netlify Drop](https://app.netlify.com/drop)：登录后把整个 `dist` 文件夹拖入页面。发布完成后分享生成的 HTTPS 网址。
- 已有静态服务器：将 ZIP 解压到站点目录，确保 `index.html` 位于该目录顶层。服务器无需安装 Python。
- 如果想发布自己写的祝福，请在网页中「保存互动贺卡」，把下载的 HTML 改名为 `index.html`，替换 `dist` 中的同名文件后上传该目录。再次打包会恢复源码中的默认祝福。

## 更新网页

树下的默认祝福在 `src/scene.js` 的 `defaultText` 中。角色分层画在 `src/companion-art.js`，动作和站位在 `src/companions.js`，点击特效在 `src/effects.js`，树饰在 `src/charms.svg`。

修改 `src` 后，运行 `python3 christmas_tree.py --build`，将源文件与根目录更新后的 `index.html` 一起提交。音乐和雪景已包含在仓库中，无需重新制作。

动画用 JavaScript 和 WebGL 2 绘制，支持 Canvas 2D 回退。英文手写字体为 Great Vibes，许可见 [OFL.txt](src/OFL.txt)。《初雪来信》使用 Nicholas Brosowsky 整理的 [tonejs-instruments 吉他单音](https://github.com/nbrosowsky/tonejs-instruments)（Karoryfer、Iowa，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)），经剪辑、移调与混音，详见[采样来源](https://github.com/nbrosowsky/tonejs-instruments/blob/master/sample-source-info.txt)。

## 移动端回归测试

先重新构建网页，再在装有 Python Playwright 和对应浏览器的开发环境中运行 `python3 tests/test_mobile.py`。默认测试 WebKit。运行 `BROWSER=chromium python3 tests/test_mobile.py` 还会覆盖手指轻微移动、拖动、长按和取消触摸。设置 `CANVAS_2D=1` 可以测试没有 WebGL 的设备走的绘制路径。
