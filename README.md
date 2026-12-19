# 凌霄 · 云海试飞

**[下载单文件，离线体验 ↓](https://github.com/Ma-Jt/frostwing/releases/latest/download/Frostwing.html)**　·　[在线试玩](https://ma-jt.github.io/frostwing/)　·　[查看 Releases](https://github.com/Ma-Jt/frostwing/releases/latest)

**Frostwing.html**（2.2 MiB）　双击文件，用支持 WebGL 2 的浏览器打开。无需解压或安装。

[![机甲侧倾掠过云海，右侧是金色塔环](preview/238.jpg)](https://ma-jt.github.io/frostwing/)

## 从霁雪天港出发

驾驶机甲从雪山天港俯冲，穿过云海和石峰，在林间悬停，再加速穿过金色塔环。按 **W** 可以随时接管飞行，按 **C** 从雪峰重新出发。第一次试飞可以先跟随自动巡航飞出跑道，再接手转弯。

| 雪峰起飞 · 霁雪天港 | 低空穿越 · 岚桥林谷 |
| :---: | :---: |
| [![机甲从两座塔尖之间飞向雪地跑道](preview/000.jpg)](preview/000.jpg) | [![机甲掠过松林上方，沿栈桥接近停机坪](preview/424.jpg)](preview/424.jpg) |
| **减速悬停 · 林间停机坪** | **绕塔飞行 · 曜环天枢** |
| [![机甲直立悬停在山谷中的圆形平台上](preview/551.jpg)](preview/551.jpg) | [![机甲侧身掠过高塔的金色圆环](preview/723.jpg)](preview/723.jpg) |

## 操控

| 动作 | 按键 |
| --- | --- |
| 前进、减速至悬停 | W、按住 S |
| 左转、右转 | A、D |
| 上升、下降 | 空格、Q |
| 加速、侧滚 | 按住 Shift、按 F |
| 打开地图、返回起点 | M、R |
| 环顾、缩放、拍照 | 拖动鼠标、滚轮、P |

手机建议横屏游玩。左侧摇杆控制前进、减速和转向，右侧按钮控制升降、加速和悬停。

## 制作说明

机甲、建筑和航线由代码生成，天空、岩壁和冷杉使用 ImageGen 生成的贴图。项目内含 [Three.js r169 及其 MIT 许可](vendor/THREE-LICENSE.txt)。修改源码后，在项目根目录运行 `node build.mjs` 即可重新生成游戏。

飞行采用简化的自动避障。贴近树木、装饰和旋转塔环时，机翼或镜头可能与物体交叠。

[完整操作说明](docs/guide.md)　·　[项目源码 ZIP](https://github.com/Ma-Jt/frostwing/archive/refs/heads/main.zip)
