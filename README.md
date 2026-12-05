# 다이스 와일드

다이스 와일드는 React와 Vite로 만든 한국어 주사위 RPG입니다. 고블린, 마그마 메피트, 얼음 메피트 중 첫 동료를 고르고, 야생 몬스터를 포획해 세 체육관과 보스에 도전합니다. 게임 메뉴에서 클래식 Tenzies도 플레이할 수 있습니다.

## 실행

VS Code에서 프로젝트 폴더를 연 뒤 Node.js와 npm을 사용해 실행합니다.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

개인 PC에서는 Chrome 등 브라우저에서 `http://localhost:5174/`을 엽니다. 기본 개발 포트는 5174이며 이미 사용 중이면 다른 포트로 넘어가지 않고 오류를 표시합니다. 5173의 다른 프로젝트는 종료할 필요가 없습니다. 첫 실행에는 브라우저에서 `www.dnd5eapi.co`에 접속할 수 있어야 합니다.

저장은 주소별로 분리됩니다. `localhost:5173`, `localhost:5174`, `127.0.0.1:5174`는 서로 다른 저장 공간입니다. 플레이 주소는 `http://localhost:5174/`로 통일하세요. 이전 주소의 기록을 자동으로 이동하거나 삭제하지 않습니다.

```sh
npm run lint
npm run build
npm run preview
```

정적 배포에서는 Vite 프리셋과 `npm run build`, 출력 폴더 `dist`를 사용합니다. 서버나 환경 변수는 필요하지 않습니다.

## 몬스터와 공격

- [D&D 5e SRD API 목록](https://www.dnd5eapi.co/api/2014/monsters)과 각 몬스터의 상세 응답을 브라우저가 직접 가져옵니다. 68종을 선별했으며 `src/srdRoster.js`에는 목록의 ID, 한국어 번역, 타입과 등장 지역을 관리합니다. 새 종을 추가하려면 API에 있는 ID를 목록에 추가하고 `public/art/srd/<ID>.png`에 그림을 넣습니다.
- 등급은 CR 1 이하 일반, 5 이하 희귀, 10 이하 영웅, 20 미만 전설급, 20 이상 보스입니다. 등급이 올라갈수록 배지 제한과 기본 HP 및 공격 범위가 높아집니다. 야생에서는 등급 확률을 먼저 결정하고, 해당 지역의 후보를 날씨 가중치로 뽑습니다. 보스는 체육관 메뉴에서 따로 도전합니다.
- 공격 이름과 원본 피해 주사위는 API의 공격에서 가져옵니다. 도감에 원본 피해 유형과 게임에서 사용하는 범위를 함께 표시합니다. HP, 주사위 상한, PP와 타입 상성은 게임 규칙입니다. 공격력과 방어력 능력치는 쓰지 않습니다. 피해 주사위가 확인되는 공격을 최대 4개 선택하며, 가능한 기술 수에 따라 1·3·5·8레벨에 해금합니다.
- 도감에서 한국어·영어 이름으로 검색하고 등급과 타입으로 필터링할 수 있습니다. 발견, 포획, 시작 동료와 보스 격파를 기록합니다. 이미지가 없을 때는 기본 그림을 표시합니다. 원본 이미지 경로는 응답에서 읽으며, 게임 화면에는 새로 그린 픽셀 아트를 사용합니다.

## 저장과 날씨

현재 모험은 브라우저의 `dice-wild-srd-v2` 키에 저장됩니다. 이전 버전의 `dice-wild-v1` 기록은 원래 키에 보존됩니다. 진행은 브라우저와 주소별로 저장됩니다.

저장 내부의 몬스터, HP·PP·경험치, 아이템, 배지, 도감, 전투 구조를 검증합니다. 손상되면 자동 저장과 모험 진행을 중지하고 원문을 `dice-wild-srd-v2-corrupt-<시각>-<고유값>` 키에 백업합니다. 원본을 자동으로 덮어쓰지 않습니다. **원문 보존 후 새 모험**은 확인을 거친 뒤에만 실행하며, 백업이 실패하면 새 모험으로 덮어쓰지 않습니다. 저장 공간 부족·접근 거부는 오류와 재시도를 표시합니다. 다른 탭이 저장을 변경한 경우에도 자동 덮어쓰기를 중지합니다.

도감 캐시도 기술·피해 주사위·타입·서식지 등 내부 구조를 검증합니다. 손상된 항목은 사용하지 않고, 원문은 `dice-wild-srd-catalog-v1-corrupt-<시각>-<고유값>` 키에 백업한 후 API 데이터로 복구합니다. 백업 실패 시 원문을 유지하고 수신 데이터는 현재 실행에서만 사용합니다. 백업 키와 이전 버전 저장은 자동 삭제하지 않습니다.

몬스터 API 성공 응답은 브라우저에 캐시합니다. 전체 도감이 준비되면 최대 24시간 동안 저장된 데이터를 쓸 수 있습니다. 화면의 **API 다시 확인**으로 실시간 응답을 다시 요청할 수 있습니다. 연결에 실패하면 확보한 데이터 범위에서 플레이할 수 있으며, 첫 실행에 데이터가 없으면 오류와 **다시 시도** 버튼이 표시됩니다.

**연결 및 캐시 상세**에서 실패한 몬스터 ID와 HTTP 상태를 확인할 수 있습니다. 네트워크 오류·취소·시간 초과는 HTTP 응답 없음으로 구분합니다. Open-Meteo도 요청 지역, HTTP 상태, 서버가 반환한 오류 이유를 표시합니다.

기본 지역은 초록숲(서울)입니다. 숲과 동굴에서 출발해 배지로 바다·설산과 화산·고대 유적을 순서대로 엽니다. [Open-Meteo](https://open-meteo.com/en/docs)에서 지역의 현재 기온과 날씨를 조회합니다. 같은 등급에서 날씨에 맞는 타입의 등장 가중치는 2배입니다. 연결 실패 때는 기본 확률을 사용합니다. 날씨 코드는 번역하고 게임 타입으로 분류했습니다. 이 프로젝트는 비상업용 공개 API를 사용합니다. [Open-Meteo 이용 조건](https://open-meteo.com/en/terms) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

외부 연결이 제한된 환경에서는 `www.dnd5eapi.co`와 `api.open-meteo.com`에 대한 HTTPS 접근이 필요합니다. 로컬 개발 포트는 `5174`입니다.

## 안정성 검증과 밸런스 분석

```sh
node --test tests/stability.test.mjs
node scripts/analyze-balance.mjs
```

첫 명령은 메모리 저장소와 모의 API로 손상·백업 실패·부분 응답·캐시 유지 등 오류 경로를 검증합니다. 실제 브라우저 저장에는 접근하지 않습니다.

두 번째 명령은 실제 D&D API 68종과 6개 지역 날씨를 요청합니다. 변환 결과를 Git HEAD의 기존 코드와 비교하고 `reports/balance-analysis.html`, `reports/balance-data.json`을 생성합니다. 모의 테스트 데이터는 보고서에 포함하지 않습니다. 개발 서버 실행 후 `http://localhost:5174/reports/balance-analysis.html`에서 전체 상성표, 68종 HP, 모든 기술·PP·해금 레벨, 상위 기술 역전, 면역 조합, 체육관·보스 수치, 성장·아이템을 확인할 수 있습니다. 난이도는 정적 수치 분석이며 실제 플레이 승률이 아닙니다. 보고서는 게임 배포용 `dist`에 포함되지 않습니다.

## 출처와 라이선스

몬스터 API의 원본 이름, 분류, HP, CR, 공격과 피해 주사위를 사용했습니다. 한국어 이름을 추가하고 HP, 공격 범위, PP, 상성과 등장 규칙을 다이스 와일드에 맞게 구성했습니다. [D&D 5e SRD API 문서](https://docs.dnd5eapi.co/) · [5e SRD API 소스](https://github.com/5e-bits/5e-srd-api)

This work includes material taken from the System Reference Document 5.1 (“SRD 5.1”) by Wizards of the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at https://creativecommons.org/licenses/by/4.0/legalcode.

클래식 모드는 Prajit Matalia의 MIT 라이선스 Tenzies 코드를 바탕으로 합니다. [LICENSE](LICENSE)
