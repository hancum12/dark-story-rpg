# 개발 로그 06 — 세이브 백업·복원 바텀시트 분리 (Ch.06)

- **날짜**: 2026-12-29
- **챕터**: Ch.06
- **오늘의 목표**: 5장-B까지의 기능(전투·치명타 15%/1.6배·스킬 3종·동료 2마리 참전·동료 성장·포획 35%/그물/조각/환급/3초 쿨타임·자동 사냥 스킬 우선순위·자동 포획 가드레일·운디네 해안 - 2층 동기화·로그 `×N` 묶음·기록 시트·팝업/이펙트 클램프·이펙트 밀도·초기화 2단계 모달·`validateSaveData()`/`normalizeSaveData()`/`applyState()`/`importSaveJson()` 공용 함수·5개 탭·Safe Area 56px)을 모두 유지한 채, ① **[설정] 탭 단순화**(세이브 요약 카드 + `백업·복원 열기` 버튼만, 인라인 JSON textarea·버튼 4개 제거), ② **세이브 백업·복원 바텀시트 `#saveSheet`**(내보내기 탭 — JSON 뷰어·복사 3단 폴백·파일로 저장·최종 백업 시각 / 불러오기(복원) 탭 — 붙여넣기·파일 선택·**실시간 스키마 검증**·**적용 전 요약 미리보기**·구버전 보정 배지·안전장치), ③ 닫기 경로 일관성(닫기 버튼·백드롭·`ESC`·모바일 뒤로가기 `popstate`)을 구현·검증·문서화하고 GitHub `main`에 올린다.

---

## 작업 내용 (Ch.06)

| 번호 | 작업 | 결과 |
|---|---|---|
| 1 | `game/index.html` — 타이틀·메타 `Ch.05-B` → `Ch.06` | ✅ |
| 2 | `game/index.html` — `#saveSheetBackdrop` · `#saveSheet`(`role=dialog` `aria-modal=true` `tabindex=-1`) · 그립·헤더(`#saveSheetClose`)·탭(`#saveTabExport`/`#saveTabImport`)·본문(`#saveSheetBody`) 마크업 | ✅ |
| 3 | `game/index.html` — 내보내기 패널(`#sheetExportPane`): `#exportMeta` · 읽기 전용 `#saveExportText` · `#copyExportBtn`(`data-act="copy-export"`) · `#downloadExportBtn`(`data-act="download"`) · `#exportMsg` | ✅ |
| 4 | `game/index.html` — 불러오기 패널(`#sheetImportPane`): `#saveImportText` · `#saveImportFile`(`.json`) · `#clearImportBtn` · `#importValidate` · `#importPreview` · `#importApplyBtn`(초기 `disabled`) · 도움말 | ✅ |
| 5 | `game/game.js` — 상수 `BACKUP_AT_KEY 'dark_story_rpg_last_backup_v1'` · `SAVE_SHEET_TABS ['export','import']` · `UI` 확장(`saveSheet`·`saveTab`·`backupAt`·`importValid`·`importInfo`) · 히스토리 깃발(`sheetHistoryPushed`·`sheetBackPending`) | ✅ |
| 6 | `game/game.js` — `fmtClock()`·`fmtSavedAt()` · `panelSettings()` 재작성: **세이브 요약 카드**(`#saveSummaryCard` — `#saveSummaryLv`·`#saveSummaryGold`·`#saveSummaryAllies`·`#saveSummaryFloor`·`#saveSummarySavedAt`·`#saveSummaryBackupAt`) + **`#openSaveSheetBtn`**(`data-act="open-save-sheet"`)만 배치. 인라인 JSON textarea·버튼 4개 제거, 이펙트 밀도·수동 저장·초기화 유지, 기록/저장 안내는 이펙트 밀도 위로 이동 | ✅ |
| 7 | `game/game.js` — `readBackupAt()`·`markBackup()`·`exportMetaText()`·`refreshExportMeta()`·`refreshExportView()`: 내보내기 탭을 열 때마다 현재 세이브로 JSON 뷰어를 새로 채움 · 복사/저장 **성공 시에만** 최종 백업 시각 기록(별도 키) | ✅ |
| 8 | `game/game.js` — `saveCorrections(raw, d)`: 정규화로 달라진 부분을 보정 문장으로 수집(누락 필드 · 동료 `lv → level`/누락 항목/잘못된 항목 · 지역·층 · `fxDensity` · 파티 · 가방 · 장비 · 통계 · 로그 · 레벨/골드/경험치) | ✅ |
| 9 | `game/game.js` — `inspectSaveInput(raw)`: 빈 입력/파싱 실패/`normalizeSaveData()` 실패를 `{ ok:false, message }`로, 유효하면 `{ ok:true, norm, preview, corrections }`로 반환(세이브·화면 불변) | ✅ |
| 10 | `game/game.js` — `importPreviewHtml(pv, corrections)`(Lv.·골드·동료 3칸 + 현재 층 행 + `보정 없음`/`구버전 보정 N항목` 배지 + 보정 목록 + 현재 세이브 경고) · `setImportStatus(info)`(상태 줄 `.ok`/`.err` · 미리보기 표시/숨김 · `#importApplyBtn.disabled = !info.ok`) · `validateImportLive()` | ✅ |
| 11 | `game/game.js` — `setSaveTab(tab)` · `openSaveSheet(tab)`(`history.pushState`, `#saveSheet.focus()`) · `closeSaveSheet(fromPop)`(`history.back()` + `sheetBackPending`) · `popstate` 리스너 · `keydown`에서 시트 열림 중 `ESC` 닫기 / `Space` 공격 차단 | ✅ |
| 12 | `game/game.js` — `doCopyExport()`·`doDownload()`(5장 로직 유지 + 성공 시 `markBackup()`), `importSaveJson(raw)` 재작성(이중 가드 → `applyState`→`resetRuntimeForNewState`→`spawn`→`renderAuto`→`renderAll`→`save`→`closeSaveSheet`→토스트 `세이브 복원 완료 — Lv.N · G G · 동료 N마리`, 입력창 초기화), `applyImportFromSheet()`·`handleImportFile()` 재사용 · `onSaveSheetClick()` 위임 · `onPanelClick()`에서 `open-save-sheet` 처리(옛 export/import 분기 제거) | ✅ |
| 13 | `game/game.js` — `bindEvents()`: 시트 `click`·`input`(실시간 검증)·`change`(파일) · 닫기 버튼·백드롭 · 탭 버튼 · `popstate` 추가 · `init()`에서 `UI.backupAt = readBackupAt()` · `performReset()`에서 시트 관련 UI 상태 초기화 | ✅ |
| 14 | `game/style.css` — 세이브 요약 카드(`.save-summary`·`.ss-*`·`.ss-open-btn`) · 바텀시트(`.sheet-backdrop`·`.save-sheet` 84% · `.sheet-tab` · `.save-pane` · `.save-text` 300/84px) · 검증(`.import-status(.ok/.err)`) · 미리보기(`.import-preview`·`.pv-*`·`.btn-apply:disabled`). `#panel::after` 높이 14→10px | ✅ |
| 15 | Playwright 검증 — 5장 회귀 **233** 이식 + Ch.06 신규 **40** = **273 / 273 통과**, 콘솔·페이지 에러 0건 (390×844 DPR 3 회귀 · 360×780 DPR 2 6장 본 검증·캡처) | ✅ |
| 16 | 캡처 4장 (모두 360×780 DPR 2 = 720×1560) → `assets/ch06-settings-summary.png` · `ch06-sheet-export.png` · `ch06-sheet-import-preview.png` · `ch06-sheet-import-error.png` | ✅ |
| 17 | `book/chapter-06.md`·`book/devlog-06.md`·`README.md` 갱신 (이 문서 커밋) | ✅ |
| 18 | 커밋·푸시 — 본 구현 `c4776df` · 문서 커밋(이 커밋, `origin/main` HEAD) | ✅ |

---

## 커밋 (Ch.06)

| 순서 | 커밋 메시지 | 링크 | 내용 |
|---|---|---|---|
| 1 (본 구현) | `[Ch.06] 세이브 백업·복원 바텀시트 분리 — 설정 요약 카드·실시간 검증·미리보기 구현` | [`c4776df`](https://github.com/hancum12/dark-story-rpg/commit/c4776df5f2b0d18e32773f914d65b7d5e0f661cb) | `game/game.js`·`game/index.html`·`game/style.css` + 캡처 4장 — 7파일 +670/−86 |
| 2 (문서) | `[Ch.06] 6장 원고·개발 로그·README 정리` | 이 커밋 (`origin/main` HEAD) | `book/chapter-06.md`(신규) · `book/devlog-06.md`(신규) · `README.md` 갱신 |

---

## 테스트 검증 결과 (Ch.06)

**환경**: 자체 호스팅 `python3 -m http.server` + Chromium(Playwright, headless), 모바일 에뮬레이션(터치)
**뷰포트**: 390×844 DPR 3 (Ch.01~05-B 회귀 본 검증), 360×780 DPR 2 (Ch.06 본 검증·캡처)
**테스트 스크립트**: `/workspace/tmp/ch06_test.py` (Ch.05-B 스위트 233항목 이식 + T17~T21 신규 40항목) · **캡처 스크립트**: `/workspace/tmp/ch06_capture.py` (저장소에는 넣지 않음 — 문서에 결과만 기록)

### A. Ch.01~05-B 회귀 233항목

기존 `ch05b_test.py`의 233항목을 그대로 이식했습니다. **의도적으로 달라진 기대값은 두 곳**입니다.

| 바뀐 곳 | 5장-B 기대값 | 6장 기대값 | 이유 |
|---|---|---|---|
| T1.1 타이틀 | `Ch.05-B` | `Ch.06` | 버전 표기 |
| T15 세이브 백업·복원 **20항목** | `[설정]` 탭 인라인 `[JSON 내보내기]` → textarea / `[불러오기]` → `#importMsg` · 토스트 `세이브 불러오기 완료` | **바텀시트 경유** — `백업·복원 열기` → 내보내기 탭 자동 표시 / 불러오기 탭 붙여넣기 → **실시간 검증** → `[복원 적용]` → 시트 닫힘 + 토스트 `세이브 복원 완료 — Lv.5 · 310 G · 동료 2마리` · 깨진 입력은 `#importValidate.err` + `[복원 적용]` `disabled` | UI를 바텀시트로 옮긴 것이 이번 장의 변경 사항. **검증 규칙·무손실 왕복·구버전 정규화 내용은 동일** |

나머지(T1~T12 회귀 165 · T13 포획 버튼 대비 13 · T14 로그·클램프·밀도 26 · T16 초기화 2단계 모달 9)는 **모두 그대로 통과**했습니다. T15의 20체크는 항목 수와 검증 내용(JSON 내보내기 일치·필수 키 16개·복사 3단 폴백·파일 다운로드·왕복 무손실·화면 동기화·새로고침 유지·깨진 JSON/잘못된 타입 16종 방어·오류 후 복구·구버전 보정)을 그대로 유지했습니다.

### B. Ch.06 신규 40항목 (T17~T21)

| 묶음 | 검증 항목 (수) | 방법 | 결과 |
|---|---|---|---|
| **T17. [설정] 탭 단순화 (7)** | 요약 카드 + `백업·복원 열기` 버튼만 · 인라인 `textarea` 0개 · `saveBackupSec` 버튼 1개 · 옛 id(`saveExportText` 등) 패널에 없음 | DOM | 통과 |
| | 카드 내용 `Lv.5` · `310 G` · `동료 2마리` · `운디네 해안 - 2층` · 최종 저장/백업 행 · 최종 백업 `없음` | DOM | 통과 |
| | `수동 저장` → 최종 저장 `HH:MM:SS` 갱신(마지막 저장 칸과 일치) + 저장 완료 토스트 | DOM | 통과 |
| | 가방에서 아이템 판매(310 G → 322 G) → 요약 카드 골드가 상단 칩과 일치하도록 갱신 | DOM | 통과 |
| | 이펙트 밀도 옵션(기본/간소화)이 요약 카드와 함께 그대로 동작(`fxDensity` 저장) | DOM·저장값 | 통과 |
| | 360×780 레이아웃: 카드·버튼이 패널 안 · 버튼이 카드 폭 채움 · 높이 ≥ 32 · 가로 넘침 0 · 문서 스크롤 없음 | rect | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| **T18. 바텀시트 열기·탭·닫기 (10)** | 열기: `role=dialog` · `aria-modal=true` · 백드롭 · 360×780 안(높이 78~90%) · 기본 내보내기 탭 · `sheet-open` · `history.state.dsSaveSheet` · 포커스 시트 안 | DOM·rect | 통과 |
| | 내보내기 뷰어: `readonly` · 높이 150~330px · `scrollHeight > clientHeight` · `overflow-y auto` · 현재 세이브와 일치 · 메타 문구 · 두 버튼 시트 안 | DOM·computed | 통과 |
| | 탭 전환 → 불러오기: `is-on`/`aria-selected` 교체 · 패널 교체 · placeholder · 파일 input `.json` · `복원 적용` 비활성 · `비어 있다`(중립) · 세이브 불변 | DOM | 통과 |
| | 내보내기 탭 복귀: 패널·탭 상태 복원 · JSON 뷰어 유지 | DOM | 통과 |
| | `[닫기]` → 시트·백드롭 닫힘 · `sheet-open` 해제 · 히스토리 원래 자리(`history.state` null) · Lv.5 유지 | DOM | 통과 |
| | 다시 열기 성공 · **백드롭(바깥) 클릭** → 시트만 닫힘 | DOM·좌표 클릭 | 통과 |
| | 시트 열림 중 **`Space`** → 몬스터 HP 불변(공격 안 됨) · **`ESC`** → 시트 닫힘 | 키보드 이벤트 | 통과 |
| | **뒤로가기(`history.back()` → `popstate`)** → 페이지 유지 + 시트만 닫힘 · 게임 계속 · 닫은 뒤 다시 열기 정상 | 히스토리 | 통과 |
| | 레이아웃: 본문 스크롤 · 가로 넘침 0 · 닫기/탭 버튼 시트 안 · 시트 top ≥ 상단 바 bottom · 문서 스크롤 없음 | rect·computed | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| **T19. 내보내기·백업 시각 (7)** | 복사·저장 전에는 최종 백업 기록 없음(키 null · 요약 `없음` · 메타 `최종 백업 없음`) | DOM·저장값 | 통과 |
| | `[복사]`(clipboard 성공) → 클립보드 = JSON 전체 · `"클립보드에 복사했다"` · 최종 백업 시각 기록(키 숫자·메타·요약 `HH:MM`) · 토스트 `복사 완료 · 최종 백업 HH:MM` | DOM·계수 | 통과 |
| | 클립보드 거부 + `execCommand` 실패 → 전체 선택(0..len) + `"직접 복사"` 안내 · **최종 백업 시각 불변** | DOM | 통과 |
| | `execCommand` 성공 폴백 → `"텍스트 영역 폴백"` · 최종 백업 시각 갱신 | DOM | 통과 |
| | `[파일로 저장]` → `dark-story-save-YYYYMMDD-HHMM.json` · 내용 = 현재 세이브 · textarea 와 동일 · 안내 문구 · 시각 갱신 | download | 통과 |
| | 자동 사냥 ON 뒤 다시 열면 JSON 이 최신(`auto:true`)으로 새로 그려짐 · 새로고침 뒤에도 최종 백업 시각 유지(별도 키) | DOM·reload | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| **T20. 불러오기 실시간 검증·미리보기 (10)** | 빈 입력: `비어 있다`(중립) · 미리보기 숨김 · `복원 적용` 비활성 · placeholder | DOM | 통과 |
| | 유효 JSON(현재 스키마, Lv.8·777 G·동료 1·운디네 해안 2층) 입력 **즉시**(클릭 없이) → `유효한 세이브 JSON`(ok) · 미리보기 4값 · `보정 없음` 배지(ok) · 보정 목록 0 · 버튼 활성 · 세이브·화면 불변 | input 이벤트·DOM | 통과 |
| | 깨진 JSON(`{broken`) → `.err` `"JSON 읽기 실패"` · 미리보기 숨김 · 버튼 비활성 · 세이브 보존 | DOM | 통과 |
| | 깨진 스키마 **14종**(배열·null·문자열·아는 항목 없음·level/gold·bag/companions/party·auto/fxDensity/region/stats/equipped) → 원인 한 줄 + 비활성 + 미리보기 숨김 + 세이브 보존 | input 이벤트·DOM | 통과 |
| | **이중 가드**: 버튼 `disabled`를 풀고 강제 클릭해도 `importSaveJson()` 재검증이 막음(세이브 불변 · 시트 유지 · 오류 표시) | DOM | 통과 |
| | 오류 뒤 유효 JSON 다시 → 상태·미리보기 복구 · 세이브 여전히 불변 | DOM | 통과 |
| | 구버전 세이브 미리보기: Lv.7·123 G·1마리·클레이 숲 - 1층 · **`구버전 보정 5항목`** 배지(legacy) · 보정 목록 5줄(`lv → level`·파티 정리·가방 항목 등) · 버튼 활성 · 세이브 불변 | DOM | 통과 |
| | 파일 선택: 유효 파일 → textarea 채움·미리보기 Lv.8·활성 / 깨진 파일 → 오류·비활성 / `[지우기]` → 빈 입력 복귀 | `set_input_files` | 통과 |
| | 360×780 레이아웃: 미리보기 카드·가로 넘침 0 · textarea 와 `복원 적용` 버튼이 **스크롤 없이** 시트 본문 안에 보임 | rect | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| **T21. 복원 적용 실제 반영 (6)** | `[복원 적용]` → 시트 닫힘 · `localStorage` 반영(Lv.8·777 G·동료 `cslime9` level3/shards2/atk9·party·undine-coast 2층·auto false·bag·stats) · 화면 동기화(Lv.8·777 G·운디네 해안 - 2층·data-floor 2·자동 사냥 OFF·동료 1·HP 100/254·MP 30/58) · 토스트 | DOM·저장값 | 통과 |
| | `[설정]` 요약 카드 갱신(Lv.8·777 G·동료 1마리·운디네 해안 - 2층·최종 저장 시각) · 최종 백업 `없음` 유지(복원은 백업이 아님) | DOM | 통과 |
| | 다시 열면 입력창 비움·버튼 비활성·`비어 있다` · 내보내기 JSON 은 복원된 새 세이브 | DOM | 통과 |
| | 새로고침 뒤에도 유지(화면·저장값·요약 카드 동일) | reload | 통과 |
| | 새로고침 뒤 내보내기 JSON 과 `localStorage` 핵심 필드 12종 완전 일치 | DOM·저장값 | 통과 |
| | 복원 뒤 자동 사냥 ON → 1.6초 안에 전투 로그 · 몬스터 HP 표시 · 에러 0건 | DOM | 통과 |

**합계: 273 / 273 통과 (회귀 233 + 신규 40) · 콘솔/페이지 에러 0건**

**캡처 (모두 360×780 · DPR 2 = 720×1560 px, `assets/`)**

| 파일 | 크기 | 내용 |
|---|---|---|
| `ch06-settings-summary.png` | 341,849 B | `[설정]` 탭 — 세이브 요약 카드(Lv.5 · 310 G · 동료 2마리 · 운디네 해안 - 2층 · 최종 저장 11:42:00 · 최종 백업 11:48) + `백업·복원 열기` 버튼 |
| `ch06-sheet-export.png` | 125,937 B | 바텀시트 내보내기 탭 — 현재 세이브 메타 · 읽기 전용 JSON 뷰어(높이 300px 스크롤) · `복사` · `파일로 저장` |
| `ch06-sheet-import-preview.png` | 194,642 B | 불러오기(복원) 탭 — 구버전 JSON 입력 → `유효한 세이브 JSON`(초록) · 미리보기(Lv.7 · 123 G · 1마리 · 클레이 숲 - 1층) · `구버전 보정 5항목` 배지 + 목록 · `복원 적용` 활성(금빛) |
| `ch06-sheet-import-error.png` | 122,712 B | 불러오기(복원) 탭 — 무효 JSON `{"level": "abc", "gold": 999}` → 원인 한 줄 `숫자여야 할 항목(level)의 타입이 올바르지 않습니다`(빨강) · 미리보기 숨김 · `복원 적용` 비활성(회색) |

---

## 수정 사항 (Ch.06 개발 중 잡은 문제)

| 번호 | 수정 전 | 수정 후 | 이유 |
|---|---|---|---|
| 1 | T17.6 "열기 버튼이 패널 폭을 채움" 실패(`openW 328 < bodyW 360 − 20`) | 기준을 `#panelBody.clientWidth`(패딩 포함 360)에서 **요약 카드 실제 폭(328)** 으로 비교 | 버튼은 `#saveBackupSec`(패딩·테두리 안쪽) 안에 있으므로 카드 폭과 같아야 맞다. 테스트 지표가 잘못이었다 |
| 2 | T18.2 "textarea 값 == localStorage 문자열" 실패(`sameLs:false`) | `JSON.parse` 로 **파싱한 값**을 비교 | textarea 는 `JSON.stringify(S, null, 2)`(들여쓰기), 저장소는 압축 JSON — 값은 같은데 문자열 서식이 달랐다 |
| 3 | T20.9 구버전 미리보기에서 `복원 적용` 버튼 아래 10px 이 잘림(`btnBottom 734 > bodyBottom 724`) | 세로 여백 압축 — `#saveImportText` 96→84px · `.save-sheet-body` 패딩 9/10→8 · `.import-status`/`.import-preview` 마진·패딩 축소 · `.pv-corr-list li` 마진 0 · `.btn-apply` 패딩 11→10 | 360×780에서 **미리보기 + `복원 적용` 이 스크롤 없이** 한 화면에 들어와야 한다 |
| 4 | 첫 `[설정]` 캡처에서 `백업·복원 열기` 버튼이 패널 아래 경계에 걸려 반만 보임 | ① 요약 카드 컴팩트(`.ss-row` line-height 15→13 · 패딩 7→5) ② 기록/저장 안내 문단을 이펙트 밀도 **위로** 이동해 백업 섹션을 패널의 마지막으로 ③ `#panel::after` 그라데이션 14→10px | 패널(187px) 안에 "제목 + 카드 + 버튼"이 다 들어오도록. 설명 문단이 아래에 남아 있으면 스크롤이 카드를 밀어 올린다 |
| 5 | 무효 입력 오류 문구가 360px에서 두 줄로 넘침(`… — 기존 세이브는 그대로 둔다` 접미사) | `inspectSaveInput()` 메시지를 `JSON 읽기 실패 — 깨진 JSON이다` / `res.error` 만 남김 | "원인 한 줄 표시" 요건. 세이브 보존 안내는 이미 아래 도움말에 있다 |
| 6 | 시트를 연 뒤 `Space` 를 누르면 뒤에 있던 `백업·복원 열기` 버튼이 눌려 탭이 바뀔 수 있음 | `#saveSheet` 에 `tabindex="-1"` + `openSaveSheet()` 에서 `sheet.focus({preventScroll:true})` · `keydown` 에서 시트 열림 중 `Space` 공격 차단 | 다이얼로그가 열리면 포커스가 다이얼로그 안에 있어야 한다(T18.7 로 고정) |
| 7 | (검증 메모) T15.4 시트를 연 채로 `#autoBtn` 을 클릭하면 백드롭이 가로챔 | 테스트 흐름을 `닫기 → autoBtn → 다시 열기 → 불러오기 탭` 으로 수정 | 실제 사용자도 같은 순서로 조작한다 — 5장 인라인 UI 와 달라진 점 |

---

## 배운 점 · 메모 (Ch.06)

- **작은 패널의 해법은 '옮기기'** — `[설정]` 탭(187px)에 백업 UI 를 우겨 넣는 대신 자주 보는 **요약 카드 + 열기 버튼**만 남기고, 나머지는 화면의 84%를 쓰는 **바텀시트**로 옮겼다. 시트 안에서도 탭(내보내기/불러오기)으로 한 번 더 나눠 각 화면이 스크롤 없이 들어온다.
- **모바일 뒤로가기는 `pushState` + `popstate` 한 쌍** — 시트를 `hidden`으로만 열면 뒤로가기가 페이지 이탈이 된다. 열 때 히스토리 한 칸을 쌓고, `popstate` 에서 시트만 닫는다. 우리가 부른 `history.back()` 과 사용자의 뒤로가기는 깃발(`sheetBackPending`)로 구분한다.
- **실시간 검증은 '다시 그리지 말고 결과만 그린다'** — `input` 마다 textarea 를 다시 그리면 커서가 튄다. 상태 줄 · 미리보기 · 버튼 `disabled` 만 갱신하고, 검증은 이미 있는 `validateSaveData()`·`normalizeSaveData()`를 그대로 재사용한다(스키마 규칙 한 곳).
- **정규화를 보여 주면 신뢰가 생긴다** — `saveCorrections()`로 "무엇이 기본값으로 채워졌는지"를 목록으로 보여 주니, 구버전 세이브를 복원할 때 왜 값이 달라 보이는지 사용자가 알 수 있다.
- **백업 시각은 세이브 밖에** — 게임 진행 데이터와 무관한 기록은 별도 `localStorage` 키(`dark_story_rpg_last_backup_v1`)에 둬서 세이브 스키마(16키)를 건드리지 않았다.
- **안전장치는 테스트로 증명한다** — `disabled` + `importSaveJson()` 재검증(이중 가드)을 "버튼을 강제로 풀고 클릭해도 세이브가 그대로"로 검증했다.
- **캡처로 다시 확인** — 패널 아래 버튼이 반만 보이던 첫 캡처, 미리보기에서 `복원 적용` 이 10px 잘리던 문제를 캡처·실측으로 잡았다.

---

## 모바일 테스트 피드백 (기태 · Ch.06)

| 번호 | 날짜 | 느낀 점 | 반영 |
|---|---|---|---|
| 1 | 2026-12-29 | (Ch.06 기능 전달 후 실기기 테스트 대기 중) | — |

---

## 다음 할 일 (Ch.06 뒤)

- [ ] **동료 HP·피격·쓰러짐** (지금은 기사만 맞고 동료는 무적)
- [ ] 효과음·BGM(타격음, 치명타음, 동료 공격음, 힐음, 레벨업, 포획 성공/실패) + 설정에 음량/켜기
- [ ] 가방에서 **장비 비교**(현재 장비 vs 후보 장비 능력치 차이)
- [ ] 룬워드 조합 규칙(같은 룬 3개 → 새로운 룬워드)
- [ ] 3층 이후 던전·보스, 층별 첫 클리어 보상
- [ ] 자동 포획 사용/끄기 옵션 검토(지금은 `S.auto` 하나로 함께 제어)
- [ ] GitHub Pages 켜기(폰에서 바로 열기) — 12-28 선택 카드 답 대기 중
- [ ] 기태님 실기기(Android) 테스트 피드백 반영 — 특히 새 바텀시트의 뒤로가기·터치 스크롤 감각
