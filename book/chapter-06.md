# 6장. 세이브 백업·복원 바텀시트 — 설정 탭을 단순하게, 백업은 시트로 (Ch.06)

> 5장에서 `[설정]` 탭에 세이브 JSON 백업·복원을 넣었습니다. 그런데 휴대폰(360×780)에서 실제로 써 보니 `[설정]` 탭은 높이가 190px 남짓한 작은 패널이라, **내보내기 textarea · 복사 · 지우기 · 불러오기 textarea · 파일 선택**이 한 화면에 다 들어가지 않고 위아래로 한참 스크롤해야 했습니다. 기태님이 5장 개발 로그에 적어 둔 "설정 탭이 좁아 스크롤이 필요한 점(백업·복원 섹션을 별도 시트로 뺄지 검토)"이 이번 장의 출발점입니다.
>
> 이번 장은 백업·복원을 **[설정] 탭에서 한 번에 열리는 바텀시트(bottom sheet)** 로 옮깁니다. `[설정]` 탭에는 **현재 세이브 요약 카드**와 **`백업·복원 열기`** 버튼만 남기고, 시트 안에서는 **내보내기**와 **불러오기(복원)** 를 탭으로 나눕니다. 불러오기는 **입력하는 즉시** 스키마를 검사해 미리보기를 띄우고, 유효할 때만 `복원 적용` 버튼이 열립니다.

> **이 장에서 만드는 것**
> 5장까지의 기능(전투·치명타 15%/1.6배·스킬 3종·동료 2마리 참전·동료 성장·포획 35%/그물/조각/환급/3초 쿨타임·자동 사냥 스킬 우선순위·자동 포획 가드레일·운디네 해안 - 2층 동기화·전투 로그 `×N` 묶음과 기록 시트·팝업/이펙트 클램프·이펙트 밀도·**초기화 2단계 확인 모달**·`validateSaveData()`/`normalizeSaveData()`/`applyState()`/`importSaveJson()` 공용 함수·5개 탭·Safe Area 56px)은 **그대로 두고**, 세 가지를 바꿉니다.
> ① **`[설정]` 탭 단순화** — 3줄짜리 인라인 JSON textarea와 버튼 4개를 **세이브 요약 카드**(Lv. · 현재 층 · 골드 · 동료 수 · 최종 저장/백업 시각) + **`백업·복원 열기`** 버튼 하나로 교체합니다. 이펙트 밀도와 초기화 버튼(2단계 모달)은 그대로입니다.
> ② **세이브 백업·복원 바텀시트(`#saveSheet`)** — **내보내기 탭**(전체 JSON 뷰어 · `복사` · `파일로 저장`, 성공 시 최종 백업 시각 기록)과 **불러오기(복원) 탭**(붙여넣기·파일 선택 · **실시간 스키마 검증** · **적용 전 요약 미리보기** · 구버전 보정 표시 · 유효할 때만 활성화되는 `복원 적용`)을 제공합니다. 닫기는 **닫기 버튼 · 백드롭 · `ESC` · 모바일 뒤로가기(`popstate`)** 로 모두 됩니다.
> ③ **안전장치** — 빈 입력·깨진 JSON·잘못된 스키마는 입력 즉시 **원인 한 줄**을 띄우고 `복원 적용`을 `disabled`로 잠급니다. 버튼이 강제로 눌려도 `importSaveJson()`이 한 번 더 검증하는 **이중 가드**가 있습니다.

![Ch.06 설정 탭 — 세이브 요약 카드와 백업·복원 열기](../assets/ch06-settings-summary.png)

<sub>▲ Ch.06 `[설정]` 탭 — **세이브 요약 카드**(Lv.5 · 310 G · 동료 2마리 · 현재 층 `운디네 해안 - 2층` · 최종 저장 11:42:00 · 최종 백업 11:48)와 **`백업·복원 열기`** 버튼 하나만 남았다 (360×780)</sub>

---

## 학습 목표

- **화면이 좁으면 '층'을 나눈다** — 작은 패널에 모든 기능을 우겨 넣는 대신, 자주 보는 요약만 패널에 두고 나머지는 **바텀시트**로 분리한다.
- **입력하는 즉시 검사하는 UI** — `input` 이벤트마다 기존 `validateSaveData()` → `normalizeSaveData()`를 다시 돌려 **미리보기·버튼 상태**만 바꾼다(세이브는 건드리지 않는다).
- **브라우저 히스토리와 다이얼로그** — 시트를 열 때 `history.pushState`로 한 칸을 쌓고, `popstate`(모바일 뒤로가기)에서 시트만 닫는 법.
- **'정규화'를 눈에 보이게** — `normalizeSaveData()`가 원래 JSON과 다르게 바꾼 부분을 **보정 항목**으로 모아 미리보기에 배지로 보여 준다.
- **안전장치는 두 겹으로** — 버튼 `disabled` 하나만 믿지 않고, 실제 적용 함수(`importSaveJson`) 안에서도 다시 검증한다.

---

## 6.1 이 장을 마치면 할 수 있는 것

| 할 수 있는 것 | 어디서 확인하나요? |
|---|---|
| `[설정]` 탭의 **세이브 요약 카드**에서 Lv. · 골드 · 동료 수 · 현재 층 · 최종 저장/백업 시각을 한눈에 본다 | `#saveSummaryCard` (`#saveSummaryLv` · `#saveSummaryGold` · `#saveSummaryAllies` · `#saveSummaryFloor` · `#saveSummarySavedAt` · `#saveSummaryBackupAt`) |
| `[설정]` 탭에는 **`백업·복원 열기`** 버튼 하나만 있고, 인라인 JSON textarea는 없다 | `#openSaveSheetBtn` (`data-act="open-save-sheet"`), 패널 안 `textarea` 0개 |
| 버튼을 누르면 **바텀시트**가 아래에서 올라오고, `내보내기` / `불러오기(복원)` 탭을 오간다 | `#saveSheet` · `#saveTabExport` · `#saveTabImport` |
| 내보내기 탭에서 전체 JSON을 복사하고(`클립보드 → execCommand → 직접 복사 폴백`), 파일로 저장한다 | `#saveExportText` · `#copyExportBtn` · `#downloadExportBtn` · 파일명 `dark-story-save-YYYYMMDD-HHmm.json` |
| 복사·저장에 성공하면 **최종 백업 시각**이 기록되고, 새로고침해도 남는다 | `dark_story_rpg_last_backup_v1` 키 · 요약 카드 `최종 백업 HH:MM` |
| JSON을 붙여넣거나 파일을 고르면 **그 즉시** 검증 결과·미리보기(Lv. · 골드 · 동료 · 현재 층)가 뜬다 | `#importValidate` · `#importPreview` |
| 구버전 세이브면 **`구버전 보정 N항목`** 배지와 보정 목록이 보이고, 현재 스키마면 **`보정 없음`** 이 뜬다 | `#pvCorrections` · `.pv-badge` |
| 빈 입력·깨진 JSON·타입 불일치는 **원인 한 줄**(빨간 줄)이 뜨고 `복원 적용` 버튼이 **비활성**된다 | `#importValidate.err` · `#importApplyBtn[disabled]` |
| `복원 적용`을 누르면 `localStorage`와 화면이 한 번에 바뀌고 시트가 닫힌다 | `importSaveJson()` → `applyState()` → `resetRuntimeForNewState()` → `spawn()` · `renderAll()` · `save()` |
| 시트는 **닫기 버튼 · 백드롭 클릭 · `ESC` · 모바일 뒤로가기** 로 모두 닫힌다 | `#saveSheetClose` · `#saveSheetBackdrop` · `keydown` · `popstate` |
| 초기화는 5장의 **2단계 확인 모달** 그대로다 (`window.confirm` 미사용) | `#resetModal` |

---

## 6.2 이번 장에서 바꾼 파일

```text
dark-story-rpg/
├── game/
│   ├── index.html   ← 타이틀·메타 Ch.06, 세이브 바텀시트(#saveSheetBackdrop · #saveSheet · 탭 2개 · 패널 2개 · #importPreview · #importApplyBtn) 마크업
│   ├── style.css    ← 세이브 요약 카드(.save-summary), 바텀시트(.save-sheet · .sheet-tab · .save-pane),
│   │                   검증 상태(.import-status), 미리보기(.import-preview · .pv-*) — #panel::after 14px→10px
│   └── game.js      ← panelSettings() 단순화 · fmtClock()/fmtSavedAt() · readBackupAt()/markBackup() · refreshExportView()
│                       · saveCorrections() · inspectSaveInput() · importPreviewHtml() · setImportStatus()/validateImportLive()
│                       · setSaveTab()/openSaveSheet()/closeSaveSheet() · popstate 연동 · doCopyExport()/doDownload()(백업 시각)
│                       · importSaveJson()(이중 가드) · handleImportFile() · onSaveSheetClick()
├── assets/
│   ├── ch06-settings-summary.png     ← 단순화된 [설정] 탭(요약 카드 + 백업·복원 열기) (360×780)
│   ├── ch06-sheet-export.png         ← 바텀시트 내보내기 탭(JSON 뷰어 · 복사 · 파일로 저장) (360×780)
│   ├── ch06-sheet-import-preview.png ← 불러오기 탭 — 구버전 JSON 미리보기 + 복원 적용 활성 (360×780)
│   └── ch06-sheet-import-error.png   ← 무효 JSON — 원인 한 줄 + 복원 적용 비활성 (360×780)
└── book/
    ├── chapter-06.md   ← 지금 보고 있는 원고
    └── devlog-06.md    ← 같은 번호의 개발 로그
```

- 이 장은 **한 개의 구현 커밋**과 **문서 커밋**으로 올렸습니다. 구현 커밋 SHA와 문서 커밋(`origin/main` HEAD)은 `devlog-06.md`의 커밋 표에 적어 두었습니다.
- 5장까지의 **4단 고정 레이아웃, Safe Area 56px, 32×32 도트, 5개 탭, `localStorage` 키(`dark_story_rpg_save_v1`), 세이브 스키마, 공용 함수 4개(`validateSaveData` · `normalizeSaveData` · `applyState` · `importSaveJson`)** 는 손대지 않았습니다. 새로 만든 저장 키는 **백업 시각용 보조 키(`dark_story_rpg_last_backup_v1`) 하나뿐**이고, 세이브 JSON에는 들어가지 않습니다.

---

## 6.3 구현 기능

| 번호 | 기능 | 어디에 |
|---|---|---|
| 1 | `[설정]` 탭 — 세이브 요약 카드 + `백업·복원 열기` 버튼만 (인라인 JSON textarea 제거) | `panelSettings()` · `.save-summary` |
| 2 | 바텀시트 열기/닫기 + 탭 전환 + 히스토리(`pushState`/`popstate`) | `openSaveSheet()` · `closeSaveSheet()` · `setSaveTab()` |
| 3 | 내보내기 탭 — 전체 JSON 뷰어(읽기 전용 · 높이 제한 스크롤) · `복사`(3단 폴백) · `파일로 저장`(`Blob` + `<a download>`) | `refreshExportView()` · `doCopyExport()` · `doDownload()` |
| 4 | 최종 백업 시각 기록 — 복사/저장 성공 시 `markBackup()`, 별도 키에 저장 | `readBackupAt()` · `markBackup()` |
| 5 | 불러오기 탭 — 실시간 검증(`inspectSaveInput`) · 요약 미리보기(`importPreviewHtml`) · 구버전 보정 목록(`saveCorrections`) | `#importValidate` · `#importPreview` |
| 6 | 안전장치 — 무효 입력이면 `복원 적용` `disabled` + 원인 한 줄, 강제 클릭도 `importSaveJson()` 이중 가드 | `setImportStatus()` · `importSaveJson()` |
| 7 | 복원 적용 — `localStorage`·화면 동기화, 시트 닫힘, 완료 토스트, 입력창 초기화 | `applyImportFromSheet()` → `importSaveJson()` |
| 8 | 파일 선택 — `.json` 파일을 읽어 같은 실시간 검증 경로로 (`FileReader`) | `handleImportFile()` |

---

## 6.4 `[설정]` 탭 단순화 — 요약 카드와 열기 버튼

### (1) 왜 바꿨나 — 좁은 패널 vs 긴 백업 UI

5장의 `[설정]` 탭은 `height: clamp(150px, 24dvh, 222px)` — 360×780 화면에서는 **187px**입니다. 여기에 패널 제목(약 26px)을 빼면 본문은 160px 정도뿐이라, 5장의 인라인 백업 UI(textarea 2개 + 버튼 4개 + 안내문)는 **스크롤을 세 번은 해야** 끝까지 볼 수 있었습니다.

이번 장에서는 `[설정]` 탭의 **세이브 백업·복원 영역**을 이렇게 바꿉니다.

| 5장 (Ch.05-B) | 6장 (Ch.06) |
|---|---|
| `JSON 내보내기` · `파일로 저장` · textarea(JSON) · `복사` · `지우기` · textarea(붙여넣기) · `불러오기` · `파일 선택` (버튼 4개 + textarea 2개) | **세이브 요약 카드**(Lv. · 골드 · 동료 수 · 현재 층 · 최종 저장 · 최종 백업) + **`백업·복원 열기`** 버튼 **1개** |

### (2) `panelSettings()` — 요약 카드

```js
/* Ch.06: [설정] 탭 — 수동 저장·초기화 + 이펙트 밀도(기본/간소화) + 세이브 요약 카드와 [백업·복원 열기] 버튼.
   Ch.05-B 의 인라인 JSON textarea · 버튼 4개는 바텀시트(#saveSheet)로 옮겼다(탭이 좁아 스크롤이 길던 문제 해소). */
function panelSettings() {
  var time = fmtSavedAt(S.savedAt);
  var lite = S.fxDensity === 'lite';
  var r = regionOf(S.region);
  return (
    // … 수동 저장 / 초기화 · 통계 4칸 · 기록 안내 · 이펙트 밀도(그대로) …
    '<div class="set-sec" id="saveBackupSec">' +
    '<div class="set-sec-title">세이브 백업 · 복원</div>' +
    '<div class="save-summary" id="saveSummaryCard">' +
    '<div class="ss-head">' +
    '<span class="ss-lv" id="saveSummaryLv">Lv.' + S.level + '</span>' +
    '<span class="ss-gold" id="saveSummaryGold">' + S.gold + ' G</span>' +
    '<span class="ss-allies" id="saveSummaryAllies">동료 ' + S.companions.length + '마리</span>' +
    '</div>' +
    '<div class="ss-row"><span class="ss-k">현재 층</span><span class="ss-v" id="saveSummaryFloor">' + escapeHtml(r.label) + '</span></div>' +
    '<div class="ss-row"><span class="ss-k">최종 저장</span><span class="ss-v" id="saveSummarySavedAt">' + time + '</span></div>' +
    '<div class="ss-row"><span class="ss-k">최종 백업</span><span class="ss-v" id="saveSummaryBackupAt">' + escapeHtml(fmtClock(UI.backupAt)) + '</span></div>' +
    '</div>' +
    '<button class="mini gold ss-open-btn" type="button" id="openSaveSheetBtn" data-act="open-save-sheet">백업·복원 열기</button>' +
    '</div>'
  );
}
```

- 요약 카드의 값은 **매번 현재 `S`에서 그립니다**. 가방에서 아이템을 팔아 골드가 바뀌면 `[설정]` 탭으로 돌아왔을 때 카드의 골드도 바로 바뀝니다.
- `최종 저장`은 `S.savedAt`(저장할 때마다 `Date.now()`), `최종 백업`은 **세이브 JSON 밖의 보조 값 `UI.backupAt`** 입니다.

```js
function fmtClock(ms) {                    // 최종 백업용: 오늘이면 HH:MM, 다른 날이면 MM-DD HH:MM
  if (!ms) return '없음';
  var d = new Date(ms);
  var now = new Date();
  var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  var sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  return sameDay ? hm : ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + ' ' + hm;
}

function fmtSavedAt(ms) {                  // 마지막 저장 칸/요약 카드: HH:MM:SS (없으면 '아직 없음')
  if (!ms) return '아직 없음';
  var d = new Date(ms);
  return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2);
}
```

### (3) 최종 백업 시각 — 세이브 스키마를 건드리지 않는다

백업 시각은 게임 진행 데이터가 아니므로 `localStorage`의 **다른 키**에 따로 둡니다. 이렇게 하면 세이브 JSON의 키가 늘지 않아 5장의 "필수 키 16개" 규칙과 `validateSaveData()`가 그대로 유지됩니다.

```js
var BACKUP_AT_KEY = 'dark_story_rpg_last_backup_v1';   // 마지막 백업 시각(ms) — 세이브 스키마와 분리해 따로 저장

function readBackupAt() {
  try {
    var v = Number(localStorage.getItem(BACKUP_AT_KEY));
    return isFinite(v) && v > 0 ? v : 0;
  } catch (e) { return 0; }
}

/* 복사·파일 저장에 성공하면 마지막 백업 시각을 기록한다(설정 요약 카드에 표시) */
function markBackup() {
  UI.backupAt = Date.now();
  try { localStorage.setItem(BACKUP_AT_KEY, String(UI.backupAt)); } catch (e) {}
  refreshExportMeta();
  if (UI.tab === 'settings') renderPanel(true);
}
```

- **복사가 실패**했을 때(클립보드 거부 + `execCommand` 실패)는 `markBackup()`을 부르지 않습니다. 실제로 백업본이 생겼을 때만 시각이 갱신됩니다.
- 페이지를 열 때 `init()`에서 `UI.backupAt = readBackupAt()`으로 되살립니다.

---

## 6.5 세이브 백업·복원 바텀시트 — 구조와 열기·닫기

### (1) HTML 뼈대 (`index.html`)

```html
<!-- Ch.06: 세이브 백업·복원 바텀시트 — [설정] 탭의 '백업·복원 열기' 로 열린다. -->
<div id="saveSheetBackdrop" class="sheet-backdrop" hidden></div>
<section id="saveSheet" class="save-sheet" role="dialog" aria-modal="true" aria-labelledby="saveSheetTitle" tabindex="-1" hidden>
  <div class="save-sheet-grip" aria-hidden="true"></div>
  <div class="save-sheet-head">
    <span class="save-sheet-title" id="saveSheetTitle">세이브 백업 · 복원</span>
    <button type="button" class="sheet-close" id="saveSheetClose" aria-label="세이브 백업·복원 닫기">닫기</button>
  </div>
  <div class="save-sheet-tabs" role="tablist" aria-label="백업·복원 모드">
    <button type="button" class="sheet-tab is-on" id="saveTabExport" data-save-tab="export" role="tab" aria-selected="true">내보내기</button>
    <button type="button" class="sheet-tab" id="saveTabImport" data-save-tab="import" role="tab" aria-selected="false">불러오기(복원)</button>
  </div>
  <div class="save-sheet-body" id="saveSheetBody">
    <div class="save-pane" id="sheetExportPane" data-pane="export"> …내보내기… </div>
    <div class="save-pane" id="sheetImportPane" data-pane="import" hidden> …불러오기… </div>
  </div>
</section>
```

### (2) 화면과 겹치지 않게 — 바텀시트 CSS

```css
.sheet-backdrop { position: absolute; inset: 0; z-index: 93; background: rgba(3, 2, 8, .74); }
.save-sheet {
  position: absolute; left: 0; right: 0; bottom: 0; z-index: 94;
  height: 84%;                                /* 360×780 → 655px, top ≈ 125px (상단 바는 보인다) */
  max-height: calc(100% - 44px);
  display: flex; flex-direction: column;
  background: linear-gradient(180deg, #1a1528, #0d0a16 26%, #0a0812);
  border-top: 2px solid #7a63b8;
  padding-bottom: max(env(safe-area-inset-bottom), 56px);   /* 아래 Safe Area 56px 유지 */
}
.save-sheet-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 8px 12px 8px; }
```

- 시트는 `#app`(position: relative) 안의 **absolute** 레이어라 게임 화면 위에 뜹니다. `z-index`는 **백드롭 93 → 시트 94 → 토스트 95 → 초기화 모달 97** 순서라, 복사 완료 토스트가 시트 위에 뜨고, 초기화 모달은 시트보다 위에 있습니다.
- 머리(그립 · 제목 · 닫기)와 탭 줄은 고정이고, **본문(`#saveSheetBody`)만 스크롤**됩니다. JSON이 길어도 시트가 화면 위로 넘치지 않습니다.

### (3) 열기 · 탭 전환 · 닫기

```js
function openSaveSheet(tab) {
  if (UI.saveSheet) { if (tab) setSaveTab(tab); return; }
  UI.saveSheet = true;
  UI.saveTab = tab === 'import' ? 'import' : 'export';
  var back = $('saveSheetBackdrop'), sheet = $('saveSheet');
  if (back) back.hidden = false;
  if (sheet) sheet.hidden = false;
  var app = $('app');
  if (app) app.classList.add('sheet-open');
  setSaveTab(UI.saveTab);
  /* 포커스를 시트로 옮긴다 — 뒤의 패널 버튼이 Space 로 눌리지 않게 */
  if (sheet && sheet.focus) { try { sheet.focus({ preventScroll: true }); } catch (e) {} }
  /* 모바일 뒤로가기로 시트만 닫히도록 히스토리 한 칸을 쌓는다 */
  try {
    history.pushState({ dsSaveSheet: true }, '');
    sheetHistoryPushed = true;
  } catch (e) { sheetHistoryPushed = false; }
}

function closeSaveSheet(fromPop) {
  if (!UI.saveSheet) return;
  UI.saveSheet = false;
  var back = $('saveSheetBackdrop'), sheet = $('saveSheet');
  if (back) back.hidden = true;
  if (sheet) sheet.hidden = true;
  var app = $('app');
  if (app) app.classList.remove('sheet-open');
  if (!fromPop && sheetHistoryPushed) {      /* 버튼·백드롭·ESC 로 닫으면 쌓아 둔 히스토리 한 칸을 되돌린다 */
    sheetHistoryPushed = false;
    sheetBackPending = true;
    try { history.back(); } catch (e) { sheetBackPending = false; }
  } else {
    sheetHistoryPushed = false;
  }
  if (UI.tab === 'settings') renderPanel(true);   /* 요약 카드(최종 백업 시각) 갱신 */
}
```

- **모바일 뒤로가기**가 이 장의 작은 함정입니다. 시트를 그냥 `hidden`으로만 열면, 폰에서 뒤로가기를 눌렀을 때 시트가 닫히는 게 아니라 **페이지를 벗어나 버립니다**. 그래서 열 때 `history.pushState`로 같은 주소의 히스토리 한 칸을 쌓고, 뒤로가기로 돌아오면(`popstate`) 시트만 닫습니다.

```js
/* Ch.06: 모바일 뒤로가기 — 시트를 열 때 쌓은 히스토리로 돌아오면 시트만 닫는다 */
window.addEventListener('popstate', function () {
  if (sheetBackPending) { sheetBackPending = false; return; }   /* 우리가 부른 history.back() 은 무시 */
  if (UI.saveSheet) { sheetHistoryPushed = false; closeSaveSheet(true); return; }
  if (UI.resetModal) closeResetModal();
});
```

- `sheetBackPending`은 **닫기 버튼으로 닫을 때 우리가 부른 `history.back()`** 과 **사용자가 누른 뒤로가기**를 구별하는 깃발입니다. 이게 없으면 버튼으로 닫는 순간 `popstate`가 와서 방금 닫은 시트를 또 닫으려 할 수 있습니다.
- 키보드 처리도 한 줄 늘었습니다. 시트가 열려 있으면 **`ESC`로 닫고, `Space` 공격은 막습니다**.

```js
document.addEventListener('keydown', function (e) {
  if (UI.resetModal) { if (e.code === 'Escape') closeResetModal(); return; }
  if (UI.saveSheet) {
    if (e.code === 'Escape') closeSaveSheet();
    return;   /* 시트가 열려 있으면 Space 로 공격하지 않는다 */
  }
  if (e.code === 'Space') { e.preventDefault(); basicAttack(); }
});
```

- 닫기 경로는 네 가지로 모두 같습니다: **닫기 버튼**(`#saveSheetClose`) · **백드롭 클릭**(`#saveSheetBackdrop`, `e.target === back`일 때만) · **`ESC`** · **모바일 뒤로가기(`popstate`)**.
- 바텀시트를 열 때는 `#saveSheet`로 포커스를 옮겨 두어, 뒤에 있는 `[설정]` 패널의 `백업·복원 열기` 버튼이 `Space`로 다시 눌리지 않게 했습니다.

### (4) 탭 전환 — `setSaveTab()`

```js
function setSaveTab(tab) {
  UI.saveTab = SAVE_SHEET_TABS.indexOf(tab) >= 0 ? tab : 'export';
  var exp = $('sheetExportPane'), imp = $('sheetImportPane');
  if (exp) exp.hidden = UI.saveTab !== 'export';
  if (imp) imp.hidden = UI.saveTab !== 'import';
  var te = $('saveTabExport'), ti = $('saveTabImport');
  if (te) { te.classList.toggle('is-on', UI.saveTab === 'export'); te.setAttribute('aria-selected', UI.saveTab === 'export' ? 'true' : 'false'); }
  if (ti) { ti.classList.toggle('is-on', UI.saveTab === 'import'); ti.setAttribute('aria-selected', UI.saveTab === 'import' ? 'true' : 'false'); }
  if (UI.saveTab === 'export') refreshExportView();   /* 내보내기 탭을 열 때마다 현재 세이브로 JSON 새로 그리기 */
  var ta = $('saveImportText');
  if (ta) ta.value = UI.importText;
  validateImportLive();
  var body = $('saveSheetBody');
  if (body) body.scrollTop = 0;
}
```

- 패널 두 개를 `hidden`만 바꿔 끼우므로 **DOM이 사라지지 않습니다**. 그래서 내보내기 JSON도, 붙여넣던 JSON도 그대로 남습니다.
- 시트를 여는 동안에도 게임은 계속 돌아갑니다(자동 사냥·MP 회복). 그래서 **내보내기 탭을 열 때마다** `refreshExportView()`로 최신 `S`를 다시 그립니다.

---

## 6.6 내보내기 탭 — JSON 뷰어 · 복사 · 파일 저장

![Ch.06 바텀시트 내보내기 탭](../assets/ch06-sheet-export.png)

<sub>▲ Ch.06 바텀시트 **내보내기 탭** — 현재 세이브 메타(`Lv.5 · 310 G · 동료 2마리 · 운디네 해안 - 2층 · 최종 백업 없음`), 읽기 전용 JSON 뷰어(높이 300px 제한 · 안에서 스크롤), `복사` · `파일로 저장` (360×780)</sub>

### (1) 열면 바로 JSON이 보인다

5장에서는 `JSON 내보내기`를 한 번 눌러야 textarea가 채워졌습니다. 6장은 **내보내기 탭을 여는 순간** 현재 세이브로 뷰어를 채웁니다. 버튼 하나를 덜 누르게 됩니다.

```js
/* 내보내기 탭을 열 때마다 현재 세이브로 JSON 뷰어를 새로 채운다 */
function refreshExportView() {
  UI.exportText = buildSaveJson();                 // JSON.stringify(S, null, 2)
  var ta = $('saveExportText');
  if (ta) ta.value = UI.exportText;
  refreshExportMeta();
  UI.exportMsg = '';
  UI.exportErr = false;
  renderMsg('exportMsg', '', false);
}

function exportMetaText() {
  return '현재 세이브 · Lv.' + S.level + ' · ' + S.gold + ' G · 동료 ' + S.companions.length + '마리 · ' + regionOf(S.region).label;
}
```

- 뷰어는 **읽기 전용 `<textarea readonly>`** 이고 CSS에서 높이를 `300px`로 제한해 **안에서 스크롤**합니다(`overflow-y: auto`). 360×780에서도 JSON이 시트를 밀어내지 않습니다.
- textarea에는 `user-select: text`를 풀어 둬서(5장 규칙) 모바일에서 길게 눌러 직접 복사할 수 있습니다.

### (2) 복사 — 세 단계 폴백

5장의 `doCopyExport()`를 그대로 쓰되, **성공했을 때만 `markBackup()`** 을 부르도록 합니다.

```js
function doCopyExport() {
  var ta = $('saveExportText');
  if (!ta || !ta.value) { /* … */ return; }
  var text = ta.value;
  var fallback = function () {
    var selected = false;
    try { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); selected = true; } catch (e) { selected = false; }
    var ok = false;
    try { ok = !!(document.execCommand && document.execCommand('copy')); } catch (e) { ok = false; }
    if (ok) { UI.exportMsg = '복사되었다 (텍스트 영역 폴백)'; markBackup(); }
    else { UI.exportMsg = '클립보드를 쓸 수 없다 — 선택된 텍스트 영역을 길게 눌러 직접 복사해 달라'; }
    /* … 안내 표시 · 토스트 … */
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      UI.exportMsg = '세이브 JSON을 클립보드에 복사했다';
      markBackup();
      toast('복사 완료 · 최종 백업 ' + fmtClock(UI.backupAt));
    }).catch(fallback);
  } else {
    fallback();
  }
}
```

| 순서 | 시도 | 성공했을 때 |
|---|---|---|
| 1 | `navigator.clipboard.writeText(text)` | `"클립보드에 복사했다"` · 토스트 `복사 완료 · 최종 백업 HH:MM` |
| 2 | 클립보드가 막히면(모바일 웹뷰) textarea 전체 선택 + `document.execCommand('copy')` | `"텍스트 영역 폴백"` · 최종 백업 기록 |
| 3 | 그것도 안 되면 | **textarea 전체 선택 상태 유지** + `"직접 복사해 달라"` (최종 백업 기록 안 함) |

### (3) 파일로 저장 — `dark-story-save-YYYYMMDD-HHmm.json`

```js
function doDownload() {
  var json = buildSaveJson();
  var name = 'dark-story-save-' + fileStamp() + '.json';   // 예) dark-story-save-20261229-1237.json
  UI.exportText = json;
  var ta = $('saveExportText');
  if (ta) ta.value = json;
  try {
    var blob = new Blob([json], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      if (a.parentNode) a.parentNode.removeChild(a);
      try { URL.revokeObjectURL(url); } catch (e) {}
    }, 0);
    UI.exportMsg = '세이브 파일을 내려받았다: ' + name;
    markBackup();
    toast('세이브 파일 저장: ' + name);
  } catch (e) {
    UI.exportMsg = '파일 저장을 쓸 수 없다 — [복사]를 이용해 달라';
    /* … 오류 표시 · 토스트 … */
  }
}
```

- 파일 저장도 성공하면 `markBackup()` — 요약 카드의 `최종 백업`이 갱신됩니다.

---

## 6.7 불러오기(복원) 탭 — 실시간 검증 · 미리보기 · 안전장치

### (1) 입력하는 즉시 검사한다 — `inspectSaveInput()`

5장은 `불러오기`를 눌렀을 때만 검사했습니다. 6장은 **`input` 이벤트마다** 같은 검사를 돌려 화면만 갱신합니다. 세이브(`S` · `localStorage`)는 **이 단계에서 절대 건드리지 않습니다**.

```js
/* JSON 문자열 → { ok, empty, message, norm, preview, corrections } — 화면·세이브는 전혀 건드리지 않는다 */
function inspectSaveInput(raw) {
  var text = String(raw == null ? '' : raw).trim();
  if (!text) {
    return { ok: false, empty: true, message: '비어 있다 — 백업 JSON을 붙여넣거나 파일을 선택하세요', norm: null, preview: null, corrections: [] };
  }
  var data;
  try { data = JSON.parse(text); }
  catch (e) {
    return { ok: false, empty: false, message: 'JSON 읽기 실패 — 깨진 JSON이다', norm: null, preview: null, corrections: [] };
  }
  var res = normalizeSaveData(data);   /* validateSaveData() 를 포함해 검증 → 정규화 */
  if (!res.ok) {
    return { ok: false, empty: false, message: res.error, norm: null, preview: null, corrections: [] };
  }
  var corrections = saveCorrections(data, res.state);
  var r = regionOf(res.state.region);
  return {
    ok: true, empty: false, message: '', norm: res.state, corrections: corrections,
    preview: { level: res.state.level, gold: res.state.gold, allies: res.state.companions.length,
               floor: res.state.currentFloor, floorLabel: r.label, auto: res.state.auto, fx: res.state.fxDensity }
  };
}
```

- **검증 규칙은 5장 그대로**입니다: `validateSaveData()`가 타입을 보고(숫자 8 · 목록 4 · 객체 2 · 문자열/불리언 3), `normalizeSaveData()`가 구버전 키와 누락 필드를 흡수해 현재 스키마로 정규화합니다.
- 실패 문구도 그대로 씁니다 — 예: `세이브 JSON이 아닙니다 (객체가 아님)`, `다크 스토리 RPG 세이브 형식이 아닙니다 (아는 항목이 없음)`, `숫자여야 할 항목(level)의 타입이 올바르지 않습니다`.

### (2) '정규화'를 눈에 보이게 — `saveCorrections()`

구버전 세이브를 복원하면 **조용히** 기본값이 채워집니다. 6장은 `normalizeSaveData()`가 원래 JSON과 달라지게 한 부분을 모아 **보정 항목**으로 보여 줍니다.

```js
/* normalizeSaveData() 가 원래 JSON 과 달라지게 한 부분(구버전 보정)을 사람이 읽는 문장으로 모은다 */
function saveCorrections(raw, d) {
  var out = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  var defaults = defaultState();
  var missing = Object.keys(defaults).filter(function (k) {
    return k !== 'v' && k !== 'savedAt' && (raw[k] === undefined || raw[k] === null);
  });
  if (missing.length) out.push('누락 항목 ' + missing.length + '개를 기본값으로 채움 (' + missing.join(', ') + ')');

  if (Array.isArray(raw.companions)) {
    var legacyLv = 0, patched = 0, dropped = 0;
    raw.companions.forEach(function (c) {
      if (!c || !c.uid || !MONSTERS[c.monsterId]) { dropped += 1; return; }
      if (c.level === undefined && c.lv !== undefined) legacyLv += 1;
      var lacks = ['shards', 'role', 'baseIntervalMs', 'name'].filter(function (k) { return c[k] === undefined; });
      if (lacks.length || (c.role !== undefined && !COMP_ROLES[c.role])) patched += 1;
    });
    if (legacyLv) out.push('동료 옛 형식(lv → level) ' + legacyLv + '마리 보정');
    if (patched) out.push('동료 누락 항목(역할·주기·조각·이름) ' + patched + '마리 기본값 보정');
    if (dropped) out.push('잘못된 동료 항목 ' + dropped + '개 제외');
  }
  // … 알 수 없는 지역 → 클레이 숲 · 층 정보 보정 · fxDensity 보정
  //     파티 정리 · 잘못된 가방/장비/로그 항목 제외 · 로그 30줄 정리 · 레벨/골드/경험치 보정 …
  return out;
}
```

예를 들어 Ch.01~03 형식의 세이브(`lv`만 있는 동료 · `region`/`currentFloor`/`auto`/`fxDensity`/`equipped`/`stats`/`log` 없음 · 잘못된 `party`/`bag` 항목)는 보정 항목이 **5개** 나옵니다.

1. `누락 항목 7개를 기본값으로 채움 (region, currentFloor, auto, fxDensity, equipped, log, stats)`
2. `동료 옛 형식(lv → level) 1마리 보정`
3. `동료 누락 항목(역할·주기·조각·이름) 1마리 기본값 보정`
4. `파티 정리 (3 → 1명)`
5. `잘못된 가방 항목 1개 제외`

### (3) 미리보기 — `importPreviewHtml()` · `setImportStatus()`

![Ch.06 불러오기 탭 — 구버전 JSON 미리보기](../assets/ch06-sheet-import-preview.png)

<sub>▲ Ch.06 바텀시트 **불러오기(복원) 탭** — 구버전 JSON 입력 중: 상태 `유효한 세이브 JSON — 복원할 수 있다`(초록), **복원 미리보기**(`Lv.7` · `123 G` · `1마리` · `클레이 숲 - 1층`), **`구버전 보정 5항목`** 배지와 보정 목록, `복원 적용` 버튼 활성(금빛) (360×780)</sub>

```js
function importPreviewHtml(pv, corrections) {
  var rows =
    '<div class="pv-grid">' +
    '<div class="pv-cell"><span>레벨</span><b id="pvLevel">Lv.' + pv.level + '</b></div>' +
    '<div class="pv-cell"><span>골드</span><b id="pvGold">' + pv.gold + ' G</b></div>' +
    '<div class="pv-cell"><span>동료</span><b id="pvAllies">' + pv.allies + '마리</b></div>' +
    '</div>' +
    '<div class="pv-floor"><span>현재 층</span><b id="pvFloor">' + escapeHtml(pv.floorLabel) + '</b></div>';
  var corr;
  if (!corrections.length) {
    corr = '<div class="pv-corr none" id="pvCorrections"><span class="pv-badge ok">보정 없음</span>현재 스키마와 같다</div>';
  } else {
    corr = '<div class="pv-corr" id="pvCorrections">' +
      '<div class="pv-corr-head"><span class="pv-badge legacy">구버전 보정 ' + corrections.length + '항목</span>정규화해서 복원한다</div>' +
      '<ul class="pv-corr-list">' + corrections.map(function (c) { return '<li>' + escapeHtml(c) + '</li>'; }).join('') + '</ul>' +
      '</div>';
  }
  return '<div class="pv-title">복원 미리보기</div>' + rows + corr +
    '<div class="pv-warn">복원하면 지금 세이브(Lv.' + S.level + ' · ' + S.gold + ' G)가 이 세이브로 바뀐다.</div>';
}

/* 검증 결과를 화면에 반영 — 상태 한 줄 · 요약 미리보기 · [복원 적용] 활성/비활성 */
function setImportStatus(info) {
  UI.importInfo = info;
  UI.importValid = !!info.ok;
  UI.importMsg = info.ok ? '유효한 세이브 JSON — 복원할 수 있다' : (info.message || '');
  UI.importErr = !info.ok && !info.empty;
  var st = $('importValidate');
  if (st) {
    st.textContent = UI.importMsg;
    st.classList.toggle('ok', !!info.ok);
    st.classList.toggle('err', UI.importErr);
  }
  var pv = $('importPreview');
  if (pv) {
    if (info.ok) { pv.innerHTML = importPreviewHtml(info.preview, info.corrections); pv.hidden = false; }
    else { pv.innerHTML = ''; pv.hidden = true; }
  }
  var btn = $('importApplyBtn');
  if (btn) btn.disabled = !info.ok;   /* 안전장치: 유효한 JSON 일 때만 복원 적용 버튼이 열린다 */
}
```

- **미리보기 카드**는 `#importPreview`이고, 상태 한 줄은 `#importValidate`입니다. `ok`(초록) · `err`(빨강) · 빈 입력(회색 중립) 세 가지 색으로 나뉩니다.
- 복원은 **지금 세이브를 통째로 덮어쓰는 일**이라, 미리보기 맨 아래에 `복원하면 지금 세이브(Lv.5 · 310 G)가 이 세이브로 바뀐다`는 경고를 붙였습니다.

### (4) 무효 입력 — 원인 한 줄 + `disabled`

![Ch.06 불러오기 탭 — 무효 JSON 오류](../assets/ch06-sheet-import-error.png)

<sub>▲ 무효 JSON `{"level": "abc", "gold": 999}` 입력 시 — 원인 한 줄 `숫자여야 할 항목(level)의 타입이 올바르지 않습니다`(빨강) · 미리보기 숨김 · **`복원 적용` 비활성**(회색) (360×780)</sub>

### (5) 입력 이벤트 연결 — `bindEvents()`

```js
/* Ch.06: 세이브 백업·복원 바텀시트 — 클릭 · 입력(실시간 검증) · 파일 선택 */
var saveSheet = $('saveSheet');
if (saveSheet) {
  saveSheet.addEventListener('click', onSaveSheetClick);
  saveSheet.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'saveImportText') {
      UI.importText = e.target.value;
      validateImportLive();   /* 입력하는 즉시 스키마 검증 → 미리보기 · 버튼 상태 갱신 */
    }
  });
  saveSheet.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'saveImportFile') handleImportFile(e.target.files && e.target.files[0]);
  });
}
```

```js
function validateImportLive() {
  var ta = $('saveImportText');
  var raw = ta ? ta.value : UI.importText;
  UI.importText = raw;
  var info = inspectSaveInput(raw);
  setImportStatus(info);
  return info;
}
```

- `input` 이벤트는 **textarea를 다시 그리지 않습니다**. 상태 줄·미리보기·버튼 `disabled`만 바꾸므로, 타이핑 중에 커서가 튀지 않습니다.

### (6) 복원 적용 — 공용 `importSaveJson()`과 이중 가드

```js
/* 붙여넣은/파일에서 읽은 JSON 문자열을 검증 → 정규화 → 적용. 실패하면 기존 세이브·화면을 전혀 건드리지 않는다.
   Ch.06: 바텀시트 [복원 적용] 이 이 공용 함수를 부른다 — 실시간 검증(inspectSaveInput)과 같은 규칙을 다시 확인하는 이중 가드. */
function importSaveJson(raw) {
  var info = inspectSaveInput(raw);
  if (!info.ok) {
    setImportStatus(info);
    return false;
  }
  applyState(info.norm);            // S = 정규화 상태(HP·MP 범위 보정 포함)
  resetRuntimeForNewState();        // 팝업·이펙트·타이머·쿨다운·교전 상태 초기화
  UI.exportText = ''; UI.exportMsg = ''; UI.exportErr = false;
  UI.importText = '';
  var ta = $('saveImportText');
  if (ta) ta.value = '';
  validateImportLive();             // 다음에 열 때를 위해 빈 입력 상태로 되돌림
  spawn(); renderAuto(); renderAll(); save();
  closeSaveSheet();
  toast('세이브 복원 완료 — Lv.' + S.level + ' · ' + S.gold + ' G · 동료 ' + S.companions.length + '마리');
  return true;
}

function applyImportFromSheet() {
  var ta = $('saveImportText');
  return importSaveJson(ta ? ta.value : UI.importText);
}
```

- **이중 가드**: 버튼 `disabled`를 자바스크립트로 강제로 풀고 눌러도, `importSaveJson()`이 `inspectSaveInput()`을 다시 돌려 `ok`가 아니면 아무것도 바꾸지 않고 `false`를 돌려줍니다.
- 복원이 끝나면 **시트가 닫히고**, `renderAll()`이 상단 바·전투 화면·`[설정]` 요약 카드를 한 번에 새 값으로 그리고, `save()`가 `localStorage`에 씁니다. `toast()`는 `세이브 복원 완료 — Lv.8 · 777 G · 동료 1마리`처럼 결과를 알립니다.
- 파일 선택(`#saveImportFile`)도 같은 경로입니다:

```js
function handleImportFile(file) {
  if (!file) return;
  if (file.size > 1024 * 200) {
    setImportStatus({ ok: false, empty: false, message: '파일이 너무 크다 — 세이브 JSON(보통 수 KB)을 골라 달라', norm: null, preview: null, corrections: [] });
    return;
  }
  var reader = new FileReader();
  reader.onload = function () {
    UI.importText = String(reader.result || '');
    var ta = $('saveImportText');
    if (ta) ta.value = UI.importText;
    validateImportLive();
  };
  reader.onerror = function () {
    setImportStatus({ ok: false, empty: false, message: '파일을 읽지 못했다. 기존 세이브는 그대로 둔다', norm: null, preview: null, corrections: [] });
  };
  reader.readAsText(file);
}
```

### (7) 시트 안 클릭 위임 — `onSaveSheetClick()`

```js
/* 바텀시트 안 [data-act] 클릭 처리 */
function onSaveSheetClick(e) {
  var btn = e.target.closest('[data-act]');
  if (!btn) return;
  var act = btn.getAttribute('data-act');
  if (act === 'copy-export') { doCopyExport(); return; }
  if (act === 'download') { doDownload(); return; }
  if (act === 'import-apply') { applyImportFromSheet(); return; }
  if (act === 'clear-import') {
    UI.importText = '';
    var ta = $('saveImportText'); if (ta) ta.value = '';
    var fi = $('saveImportFile'); if (fi) fi.value = '';
    validateImportLive();
    return;
  }
}
```

---

## 6.8 이번 장의 수치·규격 정리

| 항목 | 값 | 이유 |
|---|---|---|
| 바텀시트 높이 | `84%` (360×780에서 655px, top ≈ 125px) | 상단 바(Lv·골드)는 보이게 두고, 불러오기 미리보기 + `복원 적용`이 스크롤 없이 들어가는 높이 |
| 시트 아래 여백 | `max(env(safe-area-inset-bottom), 56px)` | 5장의 Safe Area 56px 규칙 유지 |
| JSON 뷰어 높이 | `300px` (`#saveExportText`, 안에서 스크롤) | 360×780에서 JSON이 길어도 시트를 밀지 않음 |
| 붙여넣기 칸 높이 | `84px` (`#saveImportText`) | 미리보기까지 한 화면에 들어가도록 |
| 바텀시트 `z-index` | 백드롭 93 · 시트 94 · 토스트 95 · 초기화 모달 97 | 토스트가 시트 위, 모달이 시트보다 위 |
| `[설정]` 요약 카드 행 | Lv. / 골드 / 동료 수 · 현재 층 · 최종 저장 · 최종 백업 | 패널 187px 안에 카드+버튼이 들어가는 구성 |
| 백업 시각 저장 키 | `dark_story_rpg_last_backup_v1` | 세이브 JSON(16키)을 건드리지 않으려고 분리 |
| 파일 이름 | `dark-story-save-YYYYMMDD-HHmm.json` | 5장 그대로 |
| 미리보기 보정 배지 | `보정 없음` / `구버전 보정 N항목` | 정규화가 일어난 사실을 눈에 보이게 |
| 붙여넣기 실패 문구 | `JSON 읽기 실패 — 깨진 JSON이다` / `validateSaveData()`의 이유 그대로 | 360px에서 한 줄로 보이는 길이 |

---

## 6.9 직접 해 보기

1. **요약 카드 확인** — `[설정]` 탭을 열고 `수동 저장`을 누른 뒤 `최종 저장`이 초 단위로 바뀌는지 본다. 가방에서 아이템을 하나 팔고 `[설정]`으로 돌아와 `골드`가 바뀌었는지 확인한다.
2. **백업 시각** — `백업·복원 열기` → `복사`를 누르면 요약 카드의 `최종 백업`이 현재 시각(`HH:MM`)으로 바뀐다. 새로고침해도 그대로인지 본다.
3. **모바일 뒤로가기** — 시트를 연 상태에서 폰의 '뒤로' 제스처를 해 보자. 페이지가 나가지 않고 **시트만** 닫혀야 한다.
4. **구버전 세이브 미리보기** — 불러오기 탭에 `{"level":7,"exp":5,"hp":100,"mp":20,"gold":123,"bag":[],"companions":[{"uid":"cold1","monsterId":"slime","atk":10,"lv":3}],"party":["cold1"]}`를 붙여넣고, `구버전 보정` 배지와 목록을 확인한 뒤 `복원 적용`을 눌러 보자.
5. **문구 바꾸기** — `game/game.js`의 `inspectSaveInput()`에서 `'비어 있다 — 백업 JSON을 붙여넣거나 파일을 선택하세요'`를 다른 문장으로 바꾸고 빈 칸의 안내가 바뀌는지 본다.

---

## 6.10 테스트 체크리스트 (휴대폰에서 직접 — 6가지)

- [ ] `[설정]` 탭에 **세이브 요약 카드**와 **`백업·복원 열기`** 버튼만 있고, 예전 인라인 JSON 칸이 없다.
- [ ] `백업·복원 열기` → 시트가 아래에서 올라오고 **내보내기 / 불러오기(복원)** 탭을 오갈 수 있다.
- [ ] 내보내기 탭의 `복사`·`파일로 저장`이 동작하고, 성공하면 `최종 백업` 시각이 찍힌다.
- [ ] 불러오기 탭에 **유효한 JSON**을 붙여넣으면 미리보기(Lv.·골드·동료·현재 층)가 바로 뜨고 `복원 적용`이 활성화된다.
- [ ] **깨진 JSON**을 붙여넣으면 원인 한 줄(빨강)이 뜨고 `복원 적용`은 눌리지 않는다.
- [ ] 닫기 버튼 · 바깥(백드롭) 탭 · 폰의 **뒤로가기**는 모두 시트만 닫는다. `ESC`(키보드)도 같다.

---

## 6.11 자주 막히는 부분

| 증상 | 원인 | 해결 |
|---|---|---|
| 폰에서 뒤로가기를 눌렀더니 게임 페이지를 나가 버린다 | 시트를 `hidden`으로만 열고 히스토리를 쌓지 않았다 | `openSaveSheet()`에서 `history.pushState({ dsSaveSheet: true }, '')`, `popstate`에서 `closeSaveSheet(true)` |
| 닫기 버튼으로 닫을 때 시트가 두 번 닫히거나 오류가 난다 | 우리가 부른 `history.back()`의 `popstate`와 사용자의 뒤로가기를 구별하지 않았다 | `sheetBackPending` 깃발로 한 번 무시 |
| 시트가 열린 채로 `Space`를 누르면 전투가 공격된다 | `keydown`의 `Space` 처리가 모달만 막고 있었다 | `if (UI.saveSheet) { … return; }`로 공격을 막고, 열 때 `#saveSheet`로 포커스를 옮김 |
| 붙여넣는 중에 입력칸이 다시 그려져 커서가 튄다 | 실시간 검증에서 textarea까지 `innerHTML`로 다시 그렸다 | 상태 줄(`#importValidate`)·미리보기(`#importPreview`)·버튼만 갱신하고 textarea는 그대로 둠 |
| 백업 시각이 새로고침 뒤 사라진다 | 시각을 메모리 변수에만 뒀다 | `localStorage`의 별도 키 `dark_story_rpg_last_backup_v1`에 저장하고 `init()`에서 `readBackupAt()` |
| 무효 JSON인데 오류 문구가 두 줄로 넘친다 | 메시지에 `— 기존 세이브는 그대로 둔다`를 덧붙여 길어졌다 | 원인만 짧게 표시(360px에서 한 줄) — 보존 안내는 아래 도움말에 이미 있다 |

---

## 6.12 자동 검증 결과 (Ch.06)

- **273 / 273 통과** — 5장까지의 회귀 **233**(기존 165 + 5장 신규 68)을 그대로 이식하고, 6장 신규 **40**항목을 더했습니다. 콘솔·페이지 에러 0건.
- **의도적으로 바뀐 기대값**은 두 가지입니다.
  1. 타이틀 `Ch.05-B` → `Ch.06`.
  2. 5장의 세이브 백업·복원 20항목(T15)은 **바텀시트 UI를 거치도록** 경로를 바꿨습니다(내보내기는 `[JSON 내보내기]` 버튼 대신 시트를 열면 자동 표시, 불러오기는 `[불러오기]` 대신 `[복원 적용]` → 시트 닫힘 + 완료 토스트).
- 6장 신규 40항목은 ①`[설정]` 탭 단순화 ②시트 열기·탭·닫기(닫기·백드롭·ESC·`popstate`) ③내보내기(복사 3단 폴백 · 파일 저장 · 백업 시각 기록) ④불러오기 실시간 검증·미리보기·보정 배지·안전장치 ⑤복원 적용 실제 반영·새로고침 유지 입니다. 자세한 표는 `devlog-06.md`에 있습니다.

---

## 6.13 회고

- **작은 화면의 답은 '치우기'가 아니라 '옮기기'였다** — `[설정]` 탭에서 백업 기능을 없애지 않고 **바텀시트**로 옮겼더니, 설정 탭은 한눈에 들어오고 백업은 넓은 시트에서 여유 있게 보입니다.
- **검증은 이미 있는 함수를 다시 쓴다** — `validateSaveData()`·`normalizeSaveData()`를 입력 이벤트마다 돌려도 가볍습니다. 세이브를 건드리지 않고 **결과만 미리 보여 주는** 일이라 안전합니다.
- **정규화는 숨기지 않는다** — 구버전 세이브가 보정되는 부분을 `구버전 보정 N항목` 배지로 보여 주니, 사용자가 '왜 레벨이 7인데 동료가 하나지?' 하고 놀라지 않습니다.
- **안전장치는 한 겹이면 부족하다** — 버튼 `disabled` + 적용 함수의 재검증(이중 가드)은 테스트로 증명할 수 있는 형태이기도 합니다.

**다음 장 예고** — 다음은 **동료 HP·피격·쓰러짐**과 **효과음·BGM**, 가방의 **장비 비교**, 룬워드 조합 규칙, 3층 이후 던전·보스 중 이어서 다룹니다.
