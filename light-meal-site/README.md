# 轻食健康食谱库

这是一个轻量的静态前端示例站点，包含首页（`index.html`）和食谱详情页（`recipe.html`）。

## 特性
- 响应式布局（基于 Bootstrap）
- 筛选与动态渲染食谱卡片
- 食谱详情页（展示材料与步骤）
- 收藏（前端 UI）交互示例

## 本地预览
在项目根目录下可使用任意静态服务器预览：

使用 Python（如果已安装）：

```powershell
python -m http.server 8000
```

使用 Node（如果已安装 Node.js）：

```powershell
npx http-server -p 8000
```

然后打开浏览器： `http://localhost:8000/index.html`

## 目录结构
```
index.html
recipe.html
css/style.css
js/main.js
js/recipe-detail.js
images/（请放置示例图片）
```

## 数据与收藏说明
- 食谱数据现在存放在 `data/recipes.json`，页面通过 `fetch` 加载该文件，便于未来替换为后端 API。
- 收藏使用 `localStorage` 持久化（键名 `lm_favorites`），在各页面间保持一致，刷新后仍然保留。
- 若图片缺失，页面会自动降级到 `images/placeholder.svg` 占位图。

## 可继续完善（建议）
- 添加真实图片到 `images/`，或在无图时显示占位图。
- 将数据迁移到 JSON 文件或后端 API，减少前端硬编码。
- 增加搜索、用户收藏持久化（localStorage 或后端）。
- 增强无障碍支持（aria 标签、键盘导航）。

如果你希望我继续：我可以替你添加占位图片、把示例数据抽到 `data/recipes.json`、或者实现本地收藏持久化（`localStorage`）。
