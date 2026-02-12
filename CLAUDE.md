# FrontEnd CLAUDE.md

## Tech Stack
- Next.js (App Router), TypeScript, Tailwind CSS, yarn

## Architecture: FSD (Feature-Sliced Design)

의존성 방향: app → pages → widgets → features → entities → shared

```
src/
├── app/                    # Next.js App Router (라우팅만)
│   ├── (auth)/             # 인증 페이지 그룹
│   └── (dashboard)/        # 대시보드 페이지 그룹
├── entities/               # 비즈니스 엔티티 (API, 타입, UI)
│   ├── user/
│   ├── layout/
│   ├── site/
│   ├── component/
│   ├── common-code/
│   └── log/
├── features/               # 사용자 시나리오 (auth 등)
│   └── auth/
├── shared/                 # 공유 자원 (하위 레이어 의존 없음)
│   ├── api/                # Axios 인스턴스, 공통 API
│   ├── lib/                # 유틸리티
│   ├── types/              # 공통 타입
│   └── ui/                 # 공통 UI 컴포넌트
└── widgets/                # 조합 컴포넌트
    ├── sidebar/
    └── header/
```

### FSD 규칙
- 각 slice는 `index.ts`로 public API를 export한다
- 상위 레이어만 하위 레이어를 import할 수 있다 (역방향 금지)
- `shared`는 다른 레이어에 의존하지 않는다
- `entities`는 `shared`만 import 가능
- `features`는 `shared`, `entities`만 import 가능

## API Spec 규칙 (필수)

**`../APISpec.md`는 BackEnd/FrontEnd 간 API 계약 문서이다.**

### API 호출 코드 작성/수정 시:
- **반드시** `../APISpec.md`를 참조하여 정확한 엔드포인트, 필드명, 타입을 확인한다
- API 호출 코드는 `src/entities/*/api/` 또는 `src/shared/api/`에 위치한다
- 타입 정의는 `src/entities/*/types/` 또는 `src/shared/types/`에 위치한다

### FrontEnd에서 API 스펙 불일치 발견 시:
- BackEnd 컨트롤러/DTO를 확인하여 실제 스펙을 파악한다
- `../APISpec.md`를 실제 BackEnd 코드 기준으로 수정한다

## Build & Run
```bash
yarn install             # 의존성 설치
yarn dev                 # 개발 서버 실행
yarn build               # 프로덕션 빌드
yarn lint                # 린트
yarn test                # 테스트
```
