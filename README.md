# SonamuTown Mini App — MVP 1

정적 HTML/CSS/JavaScript 기반 PWA 시제품입니다. 빌드 도구나 유료 라이브러리가 필요하지 않습니다.

## 파일 구성
- `index.html` : 홈, 한국어 학습, 커뮤니티, 국가별 그룹, 마이페이지
- `manifest.webmanifest` : PWA 설치 정보
- `sw.js` : 기본 오프라인 캐시
- `icon.svg` : 앱 아이콘

## SonamuTown MCP 서버

- 주소: `https://sonamutown.com/mcp`
- 방식: Streamable HTTP, 인증 없음, 읽기 전용
- 도구: 소나무타운 소개, 오늘의 한국어, 필수 표현 9개, 학습 단계, 한국어 쇼츠 검색, 한국 여행 가이드, 공개 게시글 검색
- 구현: `functions/mcp.js` (Cloudflare Pages Function)
- 회원 이메일·프로필 같은 비공개 정보는 반환하지 않으며 글쓰기 도구도 없습니다.

## 로컬 테스트
`index.html`을 브라우저에서 열어 화면을 확인할 수 있습니다. PWA 설치 및 서비스 워커는 HTTPS 배포 환경에서 테스트하세요.

## Cloudflare Pages 무료 배포 (GitHub 연동 권장)
1. GitHub에서 새 저장소를 만듭니다. 예: `sonamutown-miniapp`
2. 이 폴더 안의 파일 4개를 저장소 최상위(root)에 올립니다.
3. Cloudflare 계정에 로그인하고 Workers & Pages로 이동합니다.
4. Create application → Pages → Import an existing Git repository를 선택합니다.
5. GitHub 저장소를 연결합니다.
6. Framework preset: None, Build command: 비워두거나 `exit 0`, Build output directory: `.` (저장소 루트)로 지정합니다.
7. Deploy를 누릅니다.
8. 프로젝트 이름을 정하면 `프로젝트이름.pages.dev` 형태의 테스트 주소가 생성됩니다. 이름이 이미 사용 중이면 다른 이름을 선택해야 합니다.

## 드래그 앤 드롭 대안
Cloudflare Pages의 Direct Upload 화면에서 폴더 또는 ZIP을 업로드할 수 있습니다. 다만 Direct Upload 프로젝트는 나중에 Git integration으로 전환할 수 없으므로, GitHub 연동 방식을 권장합니다.

## 현재 버전의 한계
- 회원가입/로그인 없음
- 게시글은 브라우저 화면에만 임시 표시되며 새로고침하면 사라짐
- 국가별 그룹은 예시 데이터
- 실제 다국어 전환, 댓글 저장, 좋아요 저장, 관리자 기능 없음
- 서비스 워커 캐시는 기본 정적 파일 중심이며 콘텐츠 업데이트 후 캐시 버전 변경이 필요할 수 있음

## 2차 개발 권장
Supabase를 연결해 Auth, `profiles`, `posts`, `comments`, `groups`, `group_members`, `lessons`, `progress` 테이블을 만들고 Row Level Security 정책을 적용합니다. Supabase 무료 프로젝트는 비활성 상태가 일정 기간 지속되면 일시 중지될 수 있으므로 운영 서비스의 무중단 보장은 아닙니다.
