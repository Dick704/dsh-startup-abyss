# ABYSS · R21

DeepSeek Harness 桌面版的非官方交互式启动插件。动画、声音和仪表在本地运行，设备状态、温度和英文回复均为模拟演示。插件不读取对话内容，不调用模型或麦克风。

## 下载 · R21 RC2 公开候选版

[桌面安装包 ZIP](https://github.com/Dick704/dsh-startup-abyss/releases/download/r21-rc2/ABYSS-R21-RC2.zip) · [Web 插件 TGZ](https://github.com/Dick704/dsh-startup-abyss/releases/download/r21-rc2/ABYSS-R21-Web-RC2.tgz) · [Release 与校验文件](https://github.com/Dick704/dsh-startup-abyss/releases/tag/r21-rc2)

**桌面版**先打开一次 DeepSeek Harness，进入工作台后完全退出。完整解压 ZIP，按下表选择安装入口。重新打开宿主后点击胸盘唤醒，按 Esc 可跳过。卸载与故障处理请看[安装说明](INSTALL.md)。

**Web 版**适合使用 dsh web 的用户，尤其是 Linux 用户。请保留下载的 TGZ 并按 [Web 安装说明](https://github.com/Dick704/dsh-startup-abyss/blob/r21-rc2/dist/README.md) 操作。GitHub 自动生成的 Source code 压缩包供开发使用。

| 目标环境 | 入口 | 支持范围 |
| --- | --- | --- |
| Windows x64 | Install.cmd | 已初始化 DeepSeek Harness 桌面配置 |
| macOS Apple 芯片 | Install.command | 已初始化 DeepSeek Harness 桌面配置 |
| Linux x64 | Install.sh | 实验支持，需要兼容桌面测试版和 Python 3.9+ |

安装回归使用两个版本的官方加载器（0.3.0-rc.2、0.3.0-rc.4），覆盖安装、加载和恢复。桌面端下载、系统签名验证、GPU 渲染和音频还需要在目标设备上验收。[查看自动化测试记录](https://github.com/Dick704/dsh-startup-abyss/actions/workflows/verify.yml)。本版本尚未签名或公证，如遇安全拦截，请勿关闭系统安全保护。

## 三种启动模式

| 设置 | 体验 |
| --- | --- |
| 电影版 Cinematic | 默认。全息投影完成后等候点击。点击后自动段约 36 秒，手动停留时间另计 |
| 标准版 Standard | 约 11.5 秒。自动播放，按 X 或 I 进入交互，按 R 重新开始完整模式 |
| 极速版 Instant | 约 2 秒。轻量无声标志，不加载三维场景 |

以上时长不含宿主加载与显卡初始化。设置 → Abyss 启动可以保存模式、播放频率、音量与动态偏好。工作台右侧圆环的三个英文按钮只试听或试看一次，不覆盖保存的偏好。

## 电影版操作

1. 点亮胸口圆盘或按回车、空格。等待期间按 X 可直接检查七层机械，按 I 直达仪表。
2. 依次点击出现的四台设备或按 1–4。Hold Scan 等待逐个检查，Continue 继续。
3. Inspect 让机械在完全展开时停住。点零件、序号或按 1–7。试选 05 OPTICS，等镜头继续，或按 I 前往控制台。部件及模拟温度会跟随本轮会话。
4. 在主表悬停约三分之一秒、点击 Take Control 或拖动粒子可接管。按 1–3 复测三表，点击声呐轮换回波。想自动播放请将光标移到空白处。
5. Resume Auto 补完未完成的检查。Play Finale 或 W 播完整鲸鱼收尾。Enter Workspace 或回车快速交接。
6. 右侧圆环可选 Review Systems 回看、Replay 重播。快捷键为 Control + Shift + I 和 Control + Shift + R。重播或重载会清除本次模拟读数。

M 静音，F 全屏，R 从头播放，Esc 跳过。全屏时 Esc 可能先退出全屏。Tab 切换焦点，回车激活焦点控件。空格随阶段执行唤醒、暂停、继续、接管或补测。

## 维护者复验

在仓库完整检出后，使用 Python 3.9+ 和 Node.js 24 构建。仅自动化验证需要安装两套固定版本的宿主加载器。测试使用临时用户目录。以下命令中的 python3 在 Windows 上可改用 py -3。

```sh
python3 -I tools/build.py
python3 -I tools/pack.py --check
python3 -I tools/web_package.py --check
node tests/smoke.mjs
npm ci --ignore-scripts --prefix tests/host
npm ci --ignore-scripts --prefix tests/host4
python3 -I tests/portable.py
```

修改源码后运行构建命令，再依次用 `python3 -I tools/pack.py` 和 `python3 -I tools/web_package.py` 重建 ZIP、TGZ 和校验清单。只有完整发行包中的脚本可以直接安装。源码和素材无需复制到用户配置。

## 许可

源代码采用 [MIT](LICENSE)，保留 QIFANAI 的版权声明。图像、标志、音乐、音效与合成对白不在代码许可范围内，请勿未经授权再分发。请阅读 [第三方说明](THIRD-PARTY-NOTICES.md)。本项目由社区独立制作，未获 DeepSeek 官方背书。
