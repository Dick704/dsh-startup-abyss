# 来源、许可与发布说明

## 代码

- ABYSS 为独立的非官方 DSH 插件。宿主接入与设置接口参考和适配自 [QIFANAI/dsh-startup-jarvis](https://github.com/QIFANAI/dsh-startup-jarvis)。原作者沈宏宏，MIT 许可，见 LICENSE。本包未收录该项目的启动视频、海报、工坊动态背景或原声。
- Three.js 代码位于 scene/tail/three.*.js。保留的 MIT 许可全文也嵌入生成的场景文档。系统字体仅按名称引用。
- [DeepSeek Harness 品牌规范](https://github.com/deepseek-ai/deepseek-harness/blob/master/BRAND_GUIDELINES.zh.md)适用于相关名称及标志。使用名称说明兼容性，商标和鲸鱼标志权利归相关权利人。

## 体验素材

安装包中的概念人物、分区遮罩、胸盘、雾场、标志、动画配乐及合成对白均单列管理。代码 MIT 许可不包含上述素材，也不代表已取得第三方素材的公开分发授权。

- 人物底图和四组辅助图来自获选的 Gate01 设计。机械运动曲线来自同一系列。保留原始像素。如需复制或再分发含图版本，请先核对概念原图及标志的使用与分发范围。
- 英文对白为本地 Kokoro ONNX 预录合成。采用 bm_george、bm_daniel、af_heart、af_bella 预设。模型和声库不随包提供。[运行项目](https://github.com/thewh1teagle/kokoro-onnx) 和 [模型来源](https://huggingface.co/hexgrad/Kokoro-82M) 的说明应与输出使用范围分别核对。
- 开场机械锁定声音改用程序振荡器和带限噪声生成。其余段落为本系列已有配乐、合成音效和预录对白。
- 上传含合成声音的宣传视频时应按平台要求声明。对外发布前应排除个人数据、验收截图、备份与用户配置。

## Three.js
The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
