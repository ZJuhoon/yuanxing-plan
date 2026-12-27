# 远行计划 · 本硕博学生版

这是一个静态项目库，可部署在个人 GitHub Pages 的子目录。基础采集无需密钥。可选的 DeepSeek 全球搜寻与中文解读需要单独开通 API 并按用量付费。网页位于 site 目录，projects.json 是人工维护的中文资料，site/data.js 由 update.py 自动生成并保留巡检历史。

## 首次上传

1. 创建 GitHub 公共空仓库，默认分支使用 main。解压后把 全部文件和文件夹（包括 .github、site、所有 .py 文件、test_time.cjs 和 projects.json）放在仓库根目录，不要只上传压缩包或多套一层文件夹。
2. 推荐通过 GitHub Desktop 复制文件到仓库后提交并推送。网页上传可能漏掉隐藏目录。请确认仓库能看到 .github/workflows/daily.yml。若没有，使用 Add file → Create new file，文件名填 .github/workflows/daily.yml，粘贴压缩包内对应文件的完整内容并提交。
3. 在 Settings → Pages → Build and deployment → Source 选择 GitHub Actions。允许本仓库使用 GitHub 官方 Actions，并确认仓库策略允许工作流写入默认分支。只在自己的可信仓库运行，勿提交访问密钥。
4. 打开 Actions → Daily updates and Pages → Run workflow，选择 main。第一次推送可能早于 Pages 启用，启用后手动运行一次即可。确认 refresh 和 publish 都为绿色，在 publish 或 Settings → Pages 查看站点地址。
5. 打开网页“更新动态”，核对巡检时间和每个项目的来源结果。未上传或未启用 Actions 时，离线副本只有打包时的资料，不会自行联网。

## 启用 DeepSeek 全球搜寻与中文解读

1. 在 [DeepSeek 控制台](https://platform.deepseek.com/api_keys) 撤销所有曾公开或发进聊天的密钥，创建新密钥。请勿粘贴到聊天、代码或网页。
2. 在 GitHub 仓库的 Settings → Secrets and variables → Actions → New repository secret 新建 DEEPSEEK_API_KEY，将新密钥填入 Secret 并保存。只在可信仓库使用，限制有权修改工作流的人。
3. 在 Actions → Daily updates and Pages 手动运行一次。查看 Optional DeepSeek summaries 步骤的 Summaries added 及警告，再到网站的“每日发现”展开“AI 中文解读”。静态预览没有联网调用能力。
4. enrich.py 只在自动任务的单独步骤读取密钥。向 DeepSeek 发送公开招募标题与约 5500 字符以内的网页摘录，不发送用户筛选条件和收藏。解读会公开发布，可能不准确。移除 Secret 可停止后续调用，已发布资料仍保留。
5. 默认按北京时间每天最多尝试 12 次网页搜索和 5 次模型请求（检索词规划、批量判断与剩余额度下的旧线索解读），计数依赖上次成功提交的数据。任务中断、提交失败或跨分支运行可能导致计数不完整。实际费用以服务商账单为准。相同来源、相同摘录的成功结果复用。接口故障或密钥缺失时保留普通采集。没有合适的新公告时可能新增 0 条。

## 全球搜寻

enrich.py 调用 global_search.py，使用同一个仓库密钥接入 [DeepSeek Search API](https://api-docs.deepseek.com/guides/search/)。搜索与模型按各自规则收费。每次取至多 25 条，12 次最多返回 300 条原始搜索结果，包含重复、失效或无正文的网页。并非每天增加 300 个项目。

- 固定主题、轮换地区和模型生成的多语言检索词共同搜索最近 45 天的新公告。不限定原有订阅域名。模型筛查每天最多 20 篇候选，优先覆盖不同来源，正文相同的候选 7 天内跳过。活动期限为 1–60 天。
- 去重、过滤已截止或费用自理的条目。校验模型引用是否出自搜索返回的正文。严格组要求有中国或全球申请依据、往返机票及食宿原文片段。国籍或航段不明、部分交通补贴单列待核。原文可能来自转载，自动判断可能出错，请核实主办方公告。已截止或结束的记录移入“已过期与下一届”。正文不足时跳过，不使用搜索摘要冒充证据。
- 结果存在 site/discoveries.js 的 web 字段并自动部署至“全球搜寻”，与项目库分开，避免不可信文本写入人工项目。首页和栏目提供入口。若本次显示未配置，请确认仓库 Secret 名称与范围。Optional DeepSeek summaries 步骤日志中 Global search 是搜索统计，Summaries added 仅统计旧线索解读。401、402、429 请分别检查授权、余额及速率限制。当天搜索已经提交后，重复触发通常不重新搜索。
- 每日搜索请求数由 global_search.py 中的 SEARCH_LIMIT 控制。若密钥缺失，仍运行原有 29 个采集入口。切勿公开密钥。

## 每天做什么

每天北京时间 06:23 计划运行，实际可能延迟。推送到 main 或 master 以及手动运行也会触发。长期不活跃时请检查 Actions 是否停用。参见 [发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) 和 [重新启用工作流](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)。

1. discover.py 读取 23 个公开订阅源、5 个网站地图入口和 1 个志愿活动归档入口，按发布日、主题、资助关键词和部分地域限制筛选去重，保留近 90 天的线索。“每日发现”仅覆盖这些来源，可能漏掉新项目、误读费用或混入限制报名地区的活动。原文提及机票也可能是在说机票自理。请回到主办方公告确认中国公民资格、年龄、费用和时间。
2. update.py 巡检已收录的官网，记录页面变化并尝试提取部分项目的截止时间。失败时保留旧资料。变化提醒需要人工复查，页面能打开也不能证明仍在招生。
3. 测试通过后，工作流提交 site/data.js 和 site/discoveries.js 并发布 site。若 Save history 失败，请检查默认分支写入规则。勿将报名材料或密钥放进仓库。

## 按学段和时间查找

首页选择本科生、硕士生或博士生。默认优先列出需要在读身份的项目，也展示向多类人群开放的机会。用“仅看在读限定”收窄范围。学段只表示可能适合，还要核对年龄、年级、专业、国籍、学校提名等要求。“每日发现”按文章关键词提示学段，未明确学段的线索仍会保留。

“往返机票＋住宿＋餐食”包含仅限全奖席位、限额补助、事后报销或仅含活动时段餐食的机会。并非零花费保证。可叠加“隐藏已知报名开销”，仍请核实未披露费用和主办方资质。

## 按可参加月份查找

在“我能参加的月份”选择年份和月份，可跨年或跳月。选择月份后，仅匹配未开始或当天开始、未标记截止且完整落在所选月份的场次。日期按活动当地日历，另留签证和往返时间。切换到“每日发现”保留月份，自动识别出的日期请以原文为准。日期未定的项目默认不匹配，可在项目库另选日期可协商的机会。

## 维护项目

核对主办方公告后按 projects.json 现有示例添加中文条目，使用唯一 id，更新 reviewed 和 urls。age 写完整年龄要求，min、max 未知用 null。eligibility 写身份、语言、国籍和居住地要求，tip 写申请步骤。分别核对机票、住宿、餐食、申请费、报销上限和垫付要求。allIn 表示旅费和食宿均有支持，并不保证零费用。public 表示不要求在校身份。group 使用空格分隔本科生、硕士生、博士生。campus 为 true 表示限定在读。returnBoard 标记明确有往返机票及食宿支持的名额。priority 从 0 到 3 排列，0 优先。

periods 每个场次写一对起止日期，例如 [["2027-06-28","2027-07-04"]]，不要把报名日期填进去。flex 仅用于可协商或按岗位安排的项目。deadline 使用带时区的 ISO 时间。photo 对应 site/images 里的 JPG 文件名（不含后缀），图片来源见 credits.json。维护订阅源请编辑 discover.py。

本地使用 Python 3.12 和 Node.js。执行 python -m unittest -q 和 node test_time.cjs 运行测试。python update.py --build 仅重新生成项目库。python discover.py 和 python update.py 分别联网搜集和巡检。打开 site/index.html 预览。

## 已过期与下一届

北京时间每天 06:23 的原有自动任务继续运行，DeepSeek 搜索每日最多 12 次，其中最多 2 次轮查旧项目。搜索原网站的后续公告，其余次数用于搜集新项目。项目库仍会每日巡检已知官网。当天已完成联网搜索后，普通推送不会重复消费同一天的检索额度。

项目库保留原条目。每日发现和全球搜寻的已知过期记录写入 site/discoveries.js 的 history。明确到时区的截止日期按实际时刻判断，只有日期的按北京时间当日结束后归档。多期项目各自标注截止，整项在最后一期截止或结束后归档。没有日期的旧线索可能按采集窗口淘汰，不会凭空认定已过期。无法恢复启用归档前已经删除的旧记录。

下一届开放日、报名截止日及活动时间分开显示。有可信的后续日期才显示，第三方结果标记待核实。自动提取支持部分中英文明确日期格式，原站改版、图片海报、来源更换或无公告时可能查不到。可在 projects.json 给项目增加 series 字段，使用官网项目系列的完整名称。

## 往届评价巡检

每日任务通过 reviews.py 读取现有 GitHub Secret，每天优先选择最久未检查的 4 个项目。每项分正反两次搜索，最多 4 篇正文进入提取，每个项目至多两次模型调用。每天最多增加 8 次搜索和 8 次模型调用。无论定时或推送，同一北京时间日期已生成报告后跳过。接口失败不清空旧记录。

来源链接取自搜索结果。自动核对使用搜索接口返回的原文，不独立确认作者身份。系统要求署名和两段证据能在正文中定位，再复核项目、亲历、摘要、倾向。通过的中文摘要与来源写入 review-data.json，原文证据只保存评价片段的摘要哈希。update.py 合并人工与自动评价。删除误收条目时将其 proof 加入 excluded 防止相同段落再次入库。新项目可在 projects.json 填写 series 或更新 reviews.py 中的英文检索名。
