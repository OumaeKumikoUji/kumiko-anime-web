# 贡献指南（Contributing）

欢迎向 `kumiko-anime-web` 提交 Bug 修复、无障碍改进、测试补充、文档完善或面向正式站的排期勘误与功能建议！

## 1. 你可以参与的方向

- **开源组件改进**：修复边界条件、提升移动端/键盘无障碍体验、补充单元测试用例。
- **文档与翻译**：改进中文/英文文档、补充清晰的代码片段或 FAQ。
- **正式站问题反馈与排期勘误**：通过 [GitHub Issues](https://github.com/OumaeKumikoUji/kumiko-anime-web/issues) 反馈改期情报、页面排版异常或交互建议。

## 2. 开发原则（提交 PR 前请务必确认）

1. **零第三方运行时依赖**：所有模块必须保持原生 ES Modules，不引入 npm 第三方包或前端框架。
2. **严禁新增在线演示页**：本仓库**永久不创建或部署** `index.html` 在线 Demo 页，也不启用 GitHub Pages。如需本地验证组件渲染，请在临时目录编写本地页面并在提交前清理。
3. **测试全部使用虚构数据**：不要在代码或测试中硬编码生产接口、真实用户数据、账号凭据或完整番剧数据库。
4. **严格输入校验与安全渲染**：
   - 新增或修改 DOM 渲染逻辑时，禁止使用 `innerHTML` 拼接外部文本。
   - 异常输入应明确抛出 `TypeError` 或 `RangeError`，并配套编写单元测试覆盖。
5. **保持深浅色模式与移动端可用**：新增样式请放入 `components/widgets.css`，遵循 `--ka-accent` / `--ka-surface` 变量，并验证窄屏（如 `390px`）无横向溢出。

## 3. 本地测试流程

需要 **Node.js 18+**（无需 `npm install`）：

```bash
# 在仓库根目录运行全部单元测试
node --test

# 或单独运行某组测试
node --test test.mjs
node --test tests/components.test.mjs
node --test tests/utils-tools.test.mjs
```

如修改了浏览器交互组件（如滚轮、图表、日历、分档拖拽或图片压缩），建议在本地起一个临时静态服务（`python -m http.server 8080`），用临时 HTML 文件在真实浏览器中手动或自动验证桌面/移动视口及深浅色模式，确认无误后再删除临时文件并提交 PR。

## 4. 提交信息与 Pull Request 建议

- 保持单次 PR 聚焦单一主题（如「修复分档组件键盘焦点恢复」或「补充 RSS 日期字段测试」）。
- PR 描述中说明修改动机、改动范围及 `node --test` 运行结果。
- 涉及截图更新时，请确认截图不包含任何个人账号信息、私人日历链接或浏览器标签隐私内容。

## 5. 协议确认

向本仓库提交代码即表示你同意你的贡献按照项目根目录的 [MIT License](./LICENSE) 开源发布。
