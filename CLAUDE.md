# 한보금on 포털 — 작업 규칙 (Claude용)

## 도우미(챗봇)는 모든 업데이트에 답할 수 있어야 한다 (사용자 규칙, 2026-12-29)
포털의 기능을 바꾸거나 더하는 모든 작업은 같은 변경에서 아래를 함께 한다.

1. `version.json`의 `version`·`updated`·`build`를 올리고, `history` 맨 앞에 `{version, date, text}` 한 줄을 넣는다.
   도우미(`kif-helper.js`의 `updates()`)가 이 기록을 그대로 찾아 「최근 업데이트」, 「○○ 뭐가 바뀌었어?」에 답한다.
   `text`에는 메뉴 이름과 FC가 쓸 낱말(버튼 이름 등)을 넣어 찾을 수 있게 쓴다.
2. 새 메뉴·새 화면이면 `kif-helper.js`의 `SCR`(화면 설명), `NAV`(말 → 화면), `menuList()`에 더한다.
3. 새 사용법·바뀐 사용 순서면 `HOWTO`(사용 방법)를 더하거나 고친다. 관리자 전용은 `adm:1`.
4. 새 오류 문구가 생기면 `RULES_DEF`(문제 해결 규칙표)에 원인·할 일을 더한다.
5. `kif-helper.js`를 고쳤으면 맨 위 주석과 `VER`를 올리고, 모든 HTML의 `kif-helper.js?v=` 값을 바꾼다.

## 사용 매뉴얼도 모든 업데이트와 맞춘다 (사용자 규칙, 2026-12-31)
6. 포털 기능을 바꾸거나 더하는 작업은 「통합 사용 매뉴얼」(풀버전·요약본)의 해당 장도 같은 변경에서 고친다.
   - 원본: 프로젝트 파일 `AI제작물/한보금on_메뉴별_활용설명서/src` (`build.py`=풀버전, `summary.py`=요약본, 새 장은 `content_new.py`, 순서는 `build.py` ORDER).
   - `sync_snip.py`의 `BASE`(기준 포털 버전)와 `build.py`·`summary.py`의 VER·DATE·PORTAL을 올리고, `content_e.py` 버전 기록에 한 줄 더한다.
   - 버전은 `build.py`·`summary.py`의 VER만 올리면 된다. 두 스크립트가 같은 출력 폴더에 `manual.json`(요약본·풀버전 버전·개정일)을 만들고, 포털의 매뉴얼 단추·내 정보·도우미 버튼이 이 파일을 읽어 버전을 보여 준다. PDF 쪽 아래 버전도 `pdf.js`·`vs.js`가 스크립트에서 읽는다.
   - 다시 만든 두 HTML과 `manual.json`을 비공개 저장소 kif-data의 `files/manual/`(같은 이름 덮어쓰기)과 PC 바탕 화면·AI제작물 폴더에 덮어쓴다.
   - 매뉴얼을 바로 못 고친 업데이트도 version.json history에 적혀 있으면 매뉴얼 맨 앞 「이 매뉴얼 이후 바뀐 기능」 상자에 저절로 나온다.
