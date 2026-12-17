# ABYSS R21 RC2 · 内部验收包

[桌面版 ZIP](ABYSS-R21-RC2.zip) · [安装说明](../INSTALL.md) · [SHA-256](SHA256SUMS.txt)

已安装 DeepSeek Harness 桌面版的用户选择 ZIP。Windows 用 Install.cmd，macOS 用 Install.command，Linux 测试版用 sh ./Install.sh。先启动宿主一次，完全退出后再安装。未经签名或公证，暂不对外发布。

## Linux 等系统可另选 Web 版

[Web 插件 TGZ](ABYSS-R21-Web-RC2.tgz) · [SHA-256](WEB-SHA256SUMS.txt)

适用于已经配置官方 dsh 命令、使用 web 配置的用户。Web 插件通过宿主插件管理器注册，与 desktop 配置独立。需要 CLI 可用的 pnpm。若启用了其他启动插件，请先确认兼容性。文件中包含图像、音频和程序，请先确认来源。

把 TGZ 保存在长期可用的目录里，进入该目录后执行以下命令。请保留 TGZ 供宿主后续解析本地依赖。启动已有的 Web 工作台或重新载入页面，首次加载可按 Esc 跳过。实测范围以仓库 Actions 日志为准。

```sh
dsh plugin --profile web add "$PWD/ABYSS-R21-Web-RC2.tgz"
dsh plugin --profile web list
```

移除 Web 插件用下方命令。桌面版请使用原 ZIP 中对应的卸载入口。

```sh
dsh plugin --profile web remove dsh-startup-abyss
```
