# 场景输入

仅有源码时可使用自有或获授权的素材填入以下相对路径。完整验收包内已经包含对应文件。build.py 直接从本目录构建，无需旧版本。

| 文件 | 用途 |
| --- | --- |
| Gate01-Approved-Plate.png | 人物与空间底图，16∶9，使用 1920 × 1080 设计坐标 |
| Subject-Light-Mattes.png、Arena-Light-Mattes.png | 与底图同构图的人物与空间分区遮罩 |
| Fog-Volume-Slices.png、chest.png | 雾场及胸盘纹理 |
| mechanical-motion.json | angles 数组给出胸盘旋角，单位为度 |
| deepseek-mark.svg | 首个 path 的 d 属性，基准视框 23.16 × 17.04 |
| audio/hit.wav | 从点亮胸盘开始的 38.5 秒自动模式音轨 |
| audio/core.wav、memory.wav、voice.wav、enter.wav | 四段独立英文反馈，均置于 audio 目录 |
| audio/fast.wav、loop.wav | 短转场及可循环待机音，均置于 audio 目录 |

声音使用 48 kHz 立体声 PCM。更换构图时须同步修改 engine.js 中胸盘位置、投影遮罩与对应的着色器。替换音频后需核对 controls.js、art.js 中的时间点和字幕。
