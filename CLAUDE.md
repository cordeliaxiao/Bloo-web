# Bloo Grumpfin 众筹落地页 V2 - 开发记录

> 最后更新：2026-03-06

## 项目概述

**项目名称：** Bloo Grumpfin Kickstarter 预热落地页
**项目路径：** `/Users/nanwu/Desktop/AI DC/Bloom众筹落地页V2`
**部署文件夹：** `./deploy/`（用于 Netlify 部署）

**设计风格：** Glitch Dystopia + Melancholic Minimalism
**核心功能：** 邮箱收集（Google Sheets 后端）
**IP 特点：** 蓝色鱼形毛绒玩具，有腿和运动鞋，"丧丧的"表情

---

## 文件结构

```
Bloom众筹落地页V2/
├── index.html              # 主页面
├── css/
│   ├── style.css           # 基础样式
│   └── v2-new.css          # V2 新结构样式（主要样式文件）
├── js/
│   └── interactions.js     # 交互逻辑（轮播、对比滑块、视频懒加载、表单）
├── assets/
│   ├── IP-intro/           # Hero 视频
│   │   └── hero-video.mp4  (176KB)
│   ├── the-origin/         # Origin 区块
│   │   ├── origin-video.mp4 (444KB)
│   │   └── origin-poster.jpg (20KB)
│   ├── The Experience/     # Experience 区块
│   │   ├── experience.mp4  (168KB)
│   │   └── experience-poster.jpg (28KB)
│   ├── Future/             # Future 区块
│   │   ├── future2.mp4     (384KB)
│   │   └── future-poster.jpg (13KB)
│   ├── hero-soul/          # 生活场景轮播图
│   ├── the-craft/          # 工艺细节图
│   ├── reality-check/      # AI vs Reality 对比图
│   └── images/             # 其他图片（rewards、avatars 等）
├── assets_backup/          # 原始未压缩素材备份
└── deploy/                 # 部署文件夹（3.2MB）
```

---

## 页面结构（7个区块）

1. **Hero Section** - 视频背景 + 居中文案 + 邮箱表单
2. **Lifestyle Gallery** - 6张生活场景轮播
3. **Reality Check** - AI概念图 vs 实物图滑动对比
4. **The Craft** - 5张工艺细节图（绒毛、刺绣、缝线、回弹、尺寸）
5. **The Origin** - AI 进化故事 + 视频
6. **The Experience** - 揉捏体验 + 视频
7. **Future / CTA** - Midas Spark 品牌介绍 + 视频 + 邮箱表单

---

## 当前进度

### 已完成
- [x] 页面整体结构和布局
- [x] Hero 区居中布局 + 视频背景
- [x] 生活场景轮播（自动播放 + 手动切换）
- [x] Reality Check 滑动对比组件
- [x] 工艺细节图展示
- [x] 邮箱表单 + Google Sheets 集成
- [x] 响应式适配
- [x] 资源压缩优化（91MB → 3.2MB）

### 待解决问题 ⚠️
1. **图片加载问题** - 之前添加 `loading="lazy"` 导致图片不显示，已移除
2. **视频懒加载问题** - 滚动时视频未能正确加载播放
   - 已改用 scroll 事件 + getBoundingClientRect 方案
   - 需要实际测试验证是否生效

---

## 技术细节

### 视频懒加载实现（interactions.js）
```javascript
// 当前方案：scroll 事件检测
function loadLazyVideo(video) {
    const src = video.getAttribute('data-src');
    if (src && !video.src) {
        video.src = src;
        video.load();
        video.play().catch(function() {});
        video.removeAttribute('data-src');
        video.classList.remove('lazy-video');
    }
}

function checkLazyVideos() {
    const lazyVideos = document.querySelectorAll('video.lazy-video[data-src]');
    lazyVideos.forEach(function(video) {
        const rect = video.getBoundingClientRect();
        if (rect.top < window.innerHeight + 300) {
            loadLazyVideo(video);
        }
    });
}
```

### 视频 HTML 结构
```html
<video muted loop playsinline class="origin-video lazy-video"
       data-src="assets/the-origin/origin-video.mp4"
       poster="assets/the-origin/origin-poster.jpg">
</video>
```

### CSS Grid 布局注意
- 使用 `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)`
- 避免使用单纯的 `1fr`，否则内容可能撑开列宽

### 邮箱表单提交
- 使用 `mode: 'no-cors'` 提交到 Google Apps Script
- URL: `https://script.google.com/macros/s/AKfycbwVNNJkwChQwgvB5II4AGY8hBgDC6NjJ34meiTVAaZTiEGEUkHLDtXtf5VNWlcJqnm6kw/exec`

---

## 资源优化记录

### 视频压缩（ffmpeg）
```bash
# 压缩参数：CRF 32, 720p/480p, 无音频
ffmpeg -i input.mp4 -c:v libx264 -crf 32 -preset slow -vf "scale=-2:480" -an output.mp4
```

### 图片压缩（sips）
```bash
# 缩小尺寸 + 降低质量
sips -Z 800 image.jpg --out image.jpg
sips -s format jpeg -s formatOptions 60 image.jpg --out image.jpg
```

### 生成视频封面
```bash
ffmpeg -i video.mp4 -vframes 1 -q:v 10 poster.jpg
```

---

## 部署流程

1. 重建部署文件夹：
```bash
cd "/Users/nanwu/Desktop/AI DC/Bloom众筹落地页V2"
rm -rf deploy && mkdir -p deploy
cp -r index.html css js assets deploy/
```

2. 检查大小：`du -sh deploy/`（目标 < 5MB）

3. Netlify 部署：
   - 访问 https://app.netlify.com
   - 拖拽 `deploy` 文件夹到部署区域

---

## 下一步待办

1. **测试视频懒加载** - 确认滚动时视频能正确加载
2. **测试图片加载** - 确认所有图片正常显示
3. **性能测试** - 使用 Chrome DevTools Network 检查首屏加载时间
4. **如果仍然慢** - 考虑：
   - 进一步压缩视频（CRF 35+）
   - 减少首屏图片数量
   - 使用 WebP 格式
   - 换用 Vercel 或 Cloudflare Pages 部署

---

## 开发经验总结

1. **`loading="lazy"` 慎用** - 在某些场景下会导致图片不加载
2. **`autoplay` 与 `preload="none"` 冲突** - 浏览器会忽略 preload
3. **IntersectionObserver 不可靠时** - 用 scroll 事件作为降级方案
4. **视频优化** - 比图片更影响加载速度，优先压缩视频
5. **poster 属性** - 为懒加载视频提供占位图，改善用户体验

---

## 本地测试

```bash
cd "/Users/nanwu/Desktop/AI DC/Bloom众筹落地页V2/deploy"
python3 -m http.server 8888
# 访问 http://localhost:8888
```
