# p-stack-chayen

ปลั๊กอินสำหรับ coding agent ที่ติดตั้งครั้งเดียวแล้วใช้ได้ทั้ง Claude Code, Codex, GitHub Copilot และ Antigravity มีสองส่วนหลัก:

- **วิธีทำงาน** คำสั่ง `chayen-mode` จับคู่งานกับ playbook 22 แบบ แตกขั้นตอนเป็น todo กระจายงานให้ subagent และพิสูจน์ผลกับของจริงก่อนบอกว่าเสร็จ
- **ความรู้เฉพาะทาง** มี skill ราย stack สำหรับ .NET, Angular, React, Vue, SQL Server, PostgreSQL, งานทดสอบ, DevOps และ security รวมถึงงานเขียนภาษาไทยและเอกสารออกแบบระบบ

ต่อยอดจาก [pstack](https://github.com/cursor/plugins/tree/main/pstack) ของ Lauren Tan และรวม skill จาก [Chayen Framework](https://github.com/CodeJaDee/codejadee-chayen-framework)

## ติดตั้ง

| เครื่องมือ | คำสั่ง |
| --- | --- |
| Claude Code | `/plugin marketplace add CodeJaDee/p-stack-chayen` แล้ว `/plugin install p-stack-chayen@p-stack-chayen` |
| Codex | `codex plugin marketplace add CodeJaDee/p-stack-chayen` แล้ว `codex plugin add p-stack-chayen@p-stack-chayen` |
| GitHub Copilot CLI | `copilot plugin install CodeJaDee/p-stack-chayen` |
| GitHub Copilot ใน VS Code | เปิด Command Palette เลือก **Chat: Install Plugin from Source** แล้วใส่ `CodeJaDee/p-stack-chayen` |
| Antigravity | `agy plugin install https://github.com/CodeJaDee/p-stack-chayen` |

- ถ้าเคยติดตั้งปลั๊กอิน `chayen@codejadee` ไว้ ให้ถอนออกก่อน ไม่อย่างนั้น skill จะซ้ำกัน ใน Claude Code ถอนได้ด้วย `claude plugin uninstall chayen@codejadee`
- ใน Claude Code คำสั่ง `/plugin install` จะเปิดหน้าต่างให้เลือกขอบเขตการติดตั้งก่อน เลือกแล้วกดยืนยันในหน้าต่างนั้น
- ใน Codex ให้เริ่ม session ใหม่ก่อนใช้ skill ของปลั๊กอิน

### อัปเดตและถอนการติดตั้ง

| เครื่องมือ | อัปเดต | ถอนการติดตั้ง |
| --- | --- | --- |
| Claude Code | `claude plugin marketplace update p-stack-chayen` แล้ว `claude plugin update p-stack-chayen@p-stack-chayen` จากนั้นเปิด session ใหม่ หรือพิมพ์ `/reload-plugins` ใน session ที่เปิดอยู่ | `claude plugin uninstall p-stack-chayen@p-stack-chayen` ถ้ามี session ที่เปิดค้างอยู่ ให้พิมพ์ `/reload-plugins` ในนั้น |
| Codex | `codex plugin marketplace upgrade` ถ้ายังได้เวอร์ชันเดิม ให้ `remove` แล้ว `add` ใหม่ | `codex plugin remove p-stack-chayen@p-stack-chayen` |
| GitHub Copilot CLI | `copilot plugin update <ชื่อ>` โดยดูชื่อจาก `copilot plugin list` | `copilot plugin uninstall <ชื่อ>` |
| Antigravity | ถอนแล้วติดตั้งใหม่ | `agy plugin uninstall p-stack-chayen` |

Claude Code ผูกการติดตั้งไว้กับเลขเวอร์ชัน ถ้าเวอร์ชันใน `plugin.json` ไม่ขยับ คำสั่งอัปเดตจะไม่ดึงของใหม่มาให้

## ชื่อคำสั่งในแต่ละเครื่องมือ

เอกสารนี้เรียกคำสั่งด้วยชื่อ skill เวลาใช้จริงให้เติม prefix ตามเครื่องมือที่ใช้

| เครื่องมือ | รูปแบบ | ตัวอย่าง |
| --- | --- | --- |
| Claude Code | `/p-stack-chayen:<ชื่อ>` | `/p-stack-chayen:chayen-mode` |
| Codex | `$<ชื่อ>` | `$chayen-mode` |
| GitHub Copilot | `/<ชื่อ>` | `/chayen-mode` |
| Antigravity | `/<ชื่อ>` | `/chayen-mode` |

ตัวอย่างด้านล่างใช้รูปแบบของ Claude Code

## เริ่มต้นใช้งาน

สมมติว่ามีโปรเจกต์ ASP.NET Core อยู่แล้ว และเพิ่งติดตั้งปลั๊กอินเสร็จ

### 1. ให้ agent รู้จักโปรเจกต์

เปิด agent ในโฟลเดอร์โปรเจกต์ แล้วพิมพ์

```text
ช่วยสร้าง project knowledge ของ repo นี้ให้หน่อย
```

`chayen-init` จะสำรวจ stack, เวอร์ชัน, คำสั่ง build และ test, แบบแผนของโค้ด และกฎธุรกิจที่โค้ดบังคับอยู่ เช่น unique index หรือ guard ที่กันการลงทะเบียนซ้ำ แล้วเขียนผลลงโฟลเดอร์ `.chayen/` เช่น `profile.md`, `conventions.md` และ `rules.md` ทุกข้อมูลอ้างตำแหน่งในโค้ด เสร็จแล้วจะถามก่อนว่าให้เพิ่มบรรทัดที่ชี้มายังไฟล์เหล่านี้ในไฟล์ instruction ของเครื่องมือที่ทีมใช้ไหม เช่น `CLAUDE.md` สำหรับ Claude Code, `AGENTS.md` สำหรับ Codex, Copilot และ Antigravity หรือ `GEMINI.md` สำหรับ Antigravity

ถ้ามี Node ตรวจไฟล์ใน `.chayen/` ได้ด้วย `node <plugin>/skills/chayen-init/scripts/check-knowledge.mjs` ที่ root ของ repo สคริปต์จะบอกไฟล์ที่ header ไม่ครบ ยาวเกินกำหนด หรือข้อมูลอาจเก่าเพราะไฟล์ต้นทางเปลี่ยนไปแล้ว โดยไม่แก้ไฟล์ใดเลย

เมื่อจบงานด้วย `chayen-mode` agent จะบอกว่าไฟล์ความรู้ไฟล์ไหนอาจเก่าเพราะงานนี้ และอาจเสนอเพิ่มข้อควรระวังหรือการตัดสินใจลง `rules.md` เป็น diff ให้คุณอนุมัติก่อน รายละเอียดทั้งหมดอยู่ใน [docs/project-knowledge.md](docs/project-knowledge.md)

session ต่อไป agent จะอ่านไฟล์ชุดนี้ก่อนสำรวจโค้ด จึงไม่ต้องไล่ค้นใหม่ทุกครั้ง ก่อนเขียนโค้ดจะอ่านเฉพาะสูตร "Add a new X" ใน `conventions.md` ของสิ่งที่กำลังเพิ่ม และถ้าไฟล์ต้นทางเปลี่ยนไปหลังสร้างไฟล์ความรู้ agent จะยืนยันกับโค้ดจริงก่อนเชื่อ

ขั้นนี้ไม่บังคับ แต่ช่วยให้งานถัดไปเร็วขึ้น

### 2. งานแรกด้วย `chayen-mode`

```text
/p-stack-chayen:chayen-mode GET /api/orders/{id} ตอบ 500 เมื่อ order ไม่มี customer ช่วยแก้ให้หน่อย
```

สั่งครั้งเดียวพอ ไม่ต้องพิมพ์คำสั่งเพิ่มระหว่างทาง agent ทำต่อเองตามลำดับนี้จนจบ

1. agent ทวนเป้าหมาย แล้วเสนอวิธีแก้ที่เล็กที่สุดที่ยังตอบโจทย์ จากนั้นทำต่อทันทีโดยไม่รอให้คุณตอบ ถ้าเห็นว่าเข้าใจผิด พิมพ์แก้ได้ทุกเมื่อ
2. จับคู่งานกับ playbook ในกรณีนี้คือ **Bug fix** แล้วคัดลอกขั้นตอนลง todo list
3. อ่าน `chayen-backend` เพื่อดูวิธีทำงานกับ ASP.NET Core และ EF Core
4. ส่งงานสืบหาสาเหตุและงานแก้ให้ subagent แล้วตรวจ diff เอง
5. รัน build และ test ด้วยคำสั่งจริงของโปรเจกต์
6. ทำงานใน git worktree แยกจาก branch หลัก commit เป็นชิ้นเล็ก แล้ว push และเปิด PR ให้คุณรีวิว แต่ไม่ merge ให้เอง
7. ตอบกลับพร้อมหลักฐาน และบอกว่าหลักการข้อไหนทำให้ตัดสินใจแบบนั้น

ระหว่างทาง agent จะหยุดถามก่อนเฉพาะงานที่ย้อนกลับไม่ได้ เช่น deploy, force-push ไปยัง branch ที่ใช้ร่วมกัน หรือลบข้อมูล

`chayen-mode` เหมาะกับงานที่ต้องรัดกุม เช่น แก้ bug, เพิ่ม feature, refactor หรือตามดู PR ส่วนคำถามสั้นๆ ถามตามปกติได้เลย

### 3. ถามตามปกติ แล้วให้ agent เลือก skill เอง

skill ราย stack และ skill งานเขียนไม่ต้องพิมพ์ชื่อ agent จะเลือกให้เองจากเนื้องาน

```text
เขียน EF Core migration เพิ่ม index ที่ Orders.CreatedAt บน SQL Server
```

agent จะหยิบ `chayen-data` หรือ `chayen-backend` มาใช้

```text
เกลาข้อความภาษาไทยใน locales/th.json ให้อ่านลื่นขึ้น ห้ามแตะ key และ placeholder
```

agent จะหยิบ `chayen-humanizer-th` มาใช้

### 4. เรียก skill เจาะจงเมื่อต้องการ

```text
/p-stack-chayen:how ระบบ login ของโปรเจกต์นี้ทำงานยังไง
/p-stack-chayen:interrogate ช่วยหาจุดพังของ diff นี้
/p-stack-chayen:arena ลองทำหน้า dashboard นี้ 3 แบบแล้วเลือกแบบที่ดีที่สุด
```

## คำสั่งทั้งหมด

### คำสั่งที่เรียกเอง

ใน Claude Code และ Antigravity คำสั่งกลุ่มนี้ทำงานเมื่อพิมพ์ชื่อเท่านั้น agent จะไม่หยิบไปใช้เอง ส่วน Codex และ Copilot ไม่รองรับการตั้งค่านี้ จึงอาจหยิบไปใช้เองถ้าคำขอตรงกับคำอธิบายของคำสั่ง

| คำสั่ง | ทำอะไร |
| --- | --- |
| `chayen-mode` | จุดเริ่มต้นของงานที่ต้องการความรัดกุม จับคู่งานกับ playbook แตก todo กระจายงานให้ subagent และพิสูจน์ผลก่อนส่ง |
| `figure-it-out` | ออกแบบ playbook ใหม่เมื่อไม่มีแบบไหนเข้ากับงาน เช่น migration ใหญ่หรืองานที่ปล่อยให้ทำต่อเนื่องโดยไม่มีคนเฝ้า พร้อมบันทึกการตัดสินใจ |
| `arena` | ให้ agent หลายตัวทำงานเดียวกันพร้อมกัน เลือกผลงานที่ดีที่สุดเป็นฐาน แล้วดึงส่วนเด่นของตัวอื่นมารวม |
| `swarm` | แบ่งงานเป็นชิ้นให้ agent หลายตัวทำพร้อมกัน แล้วรวมผลเป็นรายงานเดียว |
| `interrogate` | ให้ agent ฝ่ายค้านหาจุดพังของ diff หรือแบบร่างการออกแบบ แล้วเก็บไว้เฉพาะข้อที่พิสูจน์ได้ |
| `how` | อธิบายว่าระบบย่อยทำงานอย่างไร หรือโค้ดใหม่ควรอยู่ที่ไหน |
| `why` | อธิบายว่าทำไมโค้ดหรือการออกแบบถึงเป็นแบบนี้ พร้อมอ้างหลักฐานจากประวัติของโค้ด |
| `tdd` | แก้ bug โดยเขียน test ที่ fail ก่อน เหมาะเมื่อรัน test ในเครื่องได้เร็ว |
| `benchmark-checklist` | ตรวจตัวเลข performance ที่วัดมาก่อนนำไปรายงาน เช่น คอขวดอยู่ตรงไหน ตั้งค่าเหมือน production หรือยัง วัดซ้ำแล้วได้ผลเดิมไหม |
| `show-me-your-work` | บันทึกการตัดสินใจลงไฟล์ TSV สำหรับงานยาวหรืองานที่ไม่มีคนเฝ้า |
| `no-comments` | ให้ agent Comment Sicko ตรวจ comment ในโค้ดก่อนส่ง review แล้วลบหรือแก้เฉพาะข้อที่ยอมรับ |
| `in-your-own-words` | ให้ agent เล่าเป้าหมายและปัญหาของคุณกลับมาด้วยคำพูดของตัวเอง |
| `chayen-response-style` | เพิ่ม ปรับ หรือถอด response style policy ในไฟล์ instruction ของคุณ โดยเลือกภาษาตอบเริ่มต้นเป็นไทยหรืออังกฤษ จะแสดงสิ่งที่จะเขียนและรอให้คุณยืนยันก่อนเสมอ |
| `typescript-best-practices` | แนวทางเขียน TypeScript ที่ใช้คู่กับหลักการเรื่อง type system |
| `principle-*` | หลักการ 24 ข้อที่ `chayen-mode` หยิบมาอ่านตามสถานการณ์ เช่น `principle-laziness-protocol` (เขียนให้น้อยที่สุด) และ `principle-prove-it-works` (พิสูจน์กับของจริง) เรียกตรงได้ทุกข้อ |

### Skill ที่ agent เลือกใช้เองตามงาน

กลุ่มนี้ไม่ต้องพิมพ์ชื่อ agent จะหยิบมาใช้เองเมื่อเนื้องานตรง ถ้าอยากบังคับใช้ก็พิมพ์ชื่อได้

| Skill | ใช้กับงาน |
| --- | --- |
| `chayen-repository` | วิเคราะห์ codebase โดยไม่แก้โค้ด เช่น stack, เวอร์ชัน, คำสั่ง build/test, dependency, ผลกระทบของการเปลี่ยน, technical debt |
| `chayen-init` | สร้างหรืออัปเดตไฟล์ความรู้ของโปรเจกต์ใน `.chayen/` ทำเมื่อสั่งเท่านั้น |
| `chayen-requirements` | ทำ requirement ให้ชัดก่อนเขียนโค้ด เช่น user story, acceptance criteria, edge case, ขอบเขตงาน |
| `architect` | ออกแบบก่อนเขียนโค้ด ทั้งระดับ type และ module และระดับระบบ เช่น ADR, ขอบเขตของ service, multitenancy, แผน migration, แผน rollout |
| `chayen-implementation` | แก้โค้ดข้ามหลายชั้น แก้ bug, refactor, อัปเกรด dependency ใน .NET, TypeScript และ Python ถ้าเรียกผ่าน `chayen-mode` ขั้นตอนจะเป็นไปตาม playbook |
| `chayen-backend` | API, validation, auth, data access, background job, messaging ใน ASP.NET Core, Node และ Python |
| `chayen-frontend` | UI ใน Angular, React/Next.js, Vue/Nuxt, Vite รวมถึง PWA, Electron และ Tauri |
| `chayen-data` | schema, migration, query และ index ใน SQL Server และ PostgreSQL ผ่าน EF Core, Dapper, Prisma หรือ SQL ตรง |
| `chayen-testing` | วางกลยุทธ์ test เขียน unit test ไปจนถึง end-to-end test และแก้ flaky test ด้วย xUnit, Jest, Vitest, Playwright, pytest และอื่นๆ |
| `chayen-security` | ตรวจโค้ดด้าน security, threat model, secret ที่หลุด, injection, XSS, dependency ที่มีช่องโหว่ |
| `chayen-performance` | วัด baseline, profiling, load test, หาคอขวด, memory leak |
| `chayen-devops` | CI/CD, Dockerfile, Terraform, Kubernetes, release, observability, runbook |
| `chayen-ai-engineering` | ฟีเจอร์ ML และ LLM, RAG, eval ของ prompt, ตรวจสิทธิ์ของ agent |
| `technical-writing` | เขียนหรือรีวิว README, API doc, architecture doc, PR description, release notes, commit message โดยตรวจทุกข้อเท็จจริงกับ repo |
| `unslop` | ตัดสำนวนแบบ AI ออกจากงานเขียน และเกลาหรือเขียนข้อความภาษาอังกฤษ เช่น บทความ, landing page, ข้อความใน UI |
| `chayen-humanizer-th` | ตรวจ เกลา หรือเขียนข้อความภาษาไทย รวมถึงข้อความในไฟล์ localization |
| `chayen-it-document-writer` | เขียนและตรวจเอกสาร Technical, Application Design และ Infrastructure Design ภาษาอังกฤษ |
| `chayen-it-document-writer-th` | เอกสารชุดเดียวกันเป็นภาษาไทย รวมถึงแปลจากภาษาอังกฤษ |

### Playbook ของ `chayen-mode`

ไม่ต้องเรียกเอง `chayen-mode` จะเลือกให้ตามงาน ถ้าอยากเลือกเองก็ระบุในคำขอได้ เช่น "ใช้ playbook Refactoring"

| Playbook | ทำอะไร |
| --- | --- |
| Investigation | หาคำตอบของคำถาม แล้วสรุปพร้อมหลักฐาน |
| Bug fix | แก้ bug โดยวางแผน ส่งงานให้ subagent แล้วตรวจผลเอง |
| Feature | เพิ่มความสามารถใหม่ |
| Refactoring | เปลี่ยนโครงสร้างโค้ดโดยพฤติกรรมต้องเหมือนเดิม |
| Perf issue | แก้ปัญหา performance โดยผูกทุกการแก้กับตัวเลขที่วัดได้ |
| Hillclimb | ปรับตัวเลขตัวหนึ่งให้ดีขึ้นซ้ำๆ เทียบกับ harness ที่ล็อกไว้ |
| Runtime forensics | วินิจฉัยปัญหาจาก process ที่รันอยู่จริง |
| Trace forensics | วินิจฉัยจากไฟล์ trace หรือ profile ที่มีอยู่แล้ว |
| Prototype | ทำต้นแบบไว้ช่วยตัดสินใจเรื่องการออกแบบ ใช้เสร็จแล้วทิ้ง |
| Visual parity | ทำให้หน้าจอเหมือนต้นฉบับทุกพิกเซล ตรวจด้วย image diff |
| Eval | ออกแบบและรันการทดลองเพื่อวัดผลของการเปลี่ยนแปลง |
| Authoring a skill | เขียน skill ใหม่ |
| Multi-phase plan | เขียนแผนหลายเฟสเป็น checklist ให้คนอื่นทำตาม ไม่ลงมือเขียนโค้ดเอง |
| Opening a PR | เปิด PR เป็น commit เล็กที่ merge ได้ทีละชิ้น ทุก playbook จบที่ขั้นนี้ |
| Babysit | ตามดู PR ทีละตัวจน CI ผ่าน และหยุดเมื่อถึงจุดที่ต้องให้คนตัดสิน |
| Shipping | ตรวจ PR แยกทีละตัว แล้ว merge เฉพาะ stack ที่ผ่าน |
| Autopilot-full | ให้ agent หนึ่งตัวดูแล PR หนึ่งตัวตั้งแต่สร้างจน merge โดยมีชุด agent ที่ไม่ได้เขียนโค้ดเป็นผู้ตรวจ |
| Autopilot-stack | เหมือน Autopilot-full แต่หยุดเมื่อตรวจผ่าน ไม่ merge เอง |
| Autonomous run | ทำงานต่อเนื่องจนถึงเงื่อนไขที่กำหนดว่าเสร็จ |
| Session pickup | รับงานต่อจาก session ก่อน โดยอ่านร่องรอยเดิมแทนการทำซ้ำ |
| Pause safely | หยุดงานโดยทิ้ง checkpoint ให้ agent ตัวใหม่ทำต่อได้ |
| Worktree cleanup | ล้าง git worktree ที่ไม่ใช้แล้ว โดยถามก่อนลบงานที่ยังไม่ commit |

### Agent

| Agent | หน้าที่ |
| --- | --- |
| `chayen-agent` | subagent ที่รับงานจาก `chayen-mode` และอ่านกฎของ `chayen-mode` ก่อนเริ่มทุกครั้ง |
| `comment-sicko` | ตรวจ comment ในโค้ดให้ `no-comments` |

## ตั้งค่าเพิ่มเติม

- **อยากให้ทุกคำตอบใช้สไตล์ภาษาไทยและอังกฤษแบบเดียวกันโดยไม่ต้องพิมพ์ `chayen-mode`** ให้เพิ่ม [response style policy](docs/response-style.md) ลงในไฟล์ instruction ของคุณเอง ปลั๊กอินไม่ได้เปิดให้อัตโนมัติ แต่สั่ง `chayen-response-style` ให้ช่วยเพิ่มได้ โดยเลือกภาษาตอบเริ่มต้นเป็นไทยหรืออังกฤษ
- **แชร์ project knowledge กับทีม** commit โฟลเดอร์ `.chayen/` ไว้ใน repo และ refresh บน branch หลัก เพราะถ้าสอง branch refresh ไฟล์เดียวกันจะ conflict ที่ header ถ้า conflict แล้ว ให้เลือกฝั่งใดฝั่งหนึ่งแล้วสั่ง refresh ใหม่ ไม่ต้องแก้ header เอง ดู [docs/project-knowledge.md](docs/project-knowledge.md)
- **เลือก model** skill ใช้ model ของ session ปัจจุบัน ถ้าต้องการ model อื่นให้บอกในคำขอ
- **ขั้นตอนเดียวกันในแต่ละโปรแกรม** [docs/harness.md](docs/harness.md) เทียบให้ดูว่าแต่ละขั้นตอนใช้เครื่องมือตัวไหนใน Claude Code, Codex, Copilot และ Antigravity

---

ถ้าจะแก้หรือเพิ่ม skill อ่าน [docs/contributing.md](docs/contributing.md) · ความปลอดภัยดูที่ [SECURITY.md](SECURITY.md) · สัญญาอนุญาต MIT ดู [LICENSE](LICENSE)
