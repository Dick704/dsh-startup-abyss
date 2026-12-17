# ABYSS R21 RC2 安装与恢复

适用于已安装 **DeepSeek Harness 桌面版** 的用户。请使用完整解压后的 ABYSS-R21 目录。安装操作离线运行，不需要管理员权限、npm 或 pnpm。此候选包未经平台签名和公证，遇到系统拦截请停止，保留提示，勿关闭系统保护。

## 安装前

1. 首次使用先打开 DeepSeek Harness，等工作台出现后完全退出。Mac 用 ⌘Q，Windows 或 Linux 请一并退出托盘及后台进程。
2. 若已装其他版本 ABYSS（含早期内部测试包），请先使用旧包卸载。标准 Jarvis 注册可自动切换并在卸载时恢复。其他启动插件须先停用。
3. 对照独立校验清单核对 ZIP 的 SHA-256，完整解压到本地普通目录，保留全部 18 个文件。脚本会在安装前检查包内清单。

| 平台 | 安装 | 卸载 |
| --- | --- | --- |
| Windows x64 | 双击 Install.cmd | 双击 Uninstall.cmd |
| macOS Apple 芯片 | 双击 Install.command | 双击 Uninstall.command |
| Linux x64 实验版 | 在解压目录执行 `sh ./Install.sh` | 执行 `sh ./Uninstall.sh` |

显示安装完成后重新打开 DeepSeek Harness。默认电影模式会等待点击胸盘，可按回车继续或 Esc 跳过。在设置中打开「Abyss 启动」切换模式。电影和标准模式需要 WebGL 2，首次加载超过 20 秒会回到工作台。可用右侧圆环重试，或选择无需三维渲染的极速模式。

## 运行环境

- 需要带完整标准库的 Python 3.9+。安装入口优先尝试常见目录的宿主内置 Python。Windows 如提示缺少 Python，使用已安装的 Python 或 Python Launcher。Linux AppImage 通常需要另备系统 python3。
- Linux 官方桌面版本仅限 [测试通道](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.4/apps/desktop/scripts/desktop-upload-plan.ts#L177-L179)。仅在已有兼容桌面配置的机器试用。纯 CLI、网页端和移动端无法使用此桌面安装入口。
- 默认目录为当前用户目录下的 `.dsh`。如设置了 `DSH_HOME`，从同一环境启动安装和卸载。无法找到配置时先确认该根目录下有 `profiles/desktop/package.json`。

## 卸载和保留数据

退出宿主后使用上表的卸载入口。原配置未另行修改时，卸载会逐字节恢复配置，保留本地偏好与私有备份。安装期间请保留 DSH 根目录的 `backups/dsh-startup-abyss`。请勿上传该目录。安装器不改宿主应用程序。遇到配置锁、同名未受管插件、补丁冲突或备份损坏时，请停止并核实原因，勿手工删除配置或锁文件。

高级用户可在解压目录用 Python 执行 `python3 -I tools/install.py dry-run` 预检，或将操作改成 `inspect`、`install`、`verify`、`uninstall --dry-run`、`uninstall`。Windows 可将 python3 换为 py -3。参数 `--dsh-home` 接受绝对路径，优先级高于环境变量。
