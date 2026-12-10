# Stella-Dev 랜딩 페이지

**기술로 문제를 해결하다**

스텔라데브의 공식 랜딩 페이지입니다. 회사의 서비스와 가치를 소개하는 웹사이트입니다.
개발 회사이기 때문에 어두운 배경으로 심플하지만 세련되고 뭔가 있어보이게 만들어야합니다.

## 서비스

- **UpServe**: 매니지드 AI 직원 - https://upserve.app
- **Slur**: 클래식 음악가를 위한 통합 플랫폼 - https://slur.stella-dev.org/
- **아보행**: AI 기반 감성 일기 앱 - https://abohaeng.stella-dev.org/
- **Day100**: 100일 챌린지 습관 형성 앱 - https://day100.stella-dev.org/

## 기술 스택

- Next.js 16
- TypeScript
- Tailwind CSS
- Docker

## 프로덕션 빌드

```bash
npm run build
npm start
```

### Polson에서 보는 UpServe 영상 생성 캔버스

`#upserve-demo`는 Polson 캔버스에서 UpServe의 영상 작업실, 장면 생성 방식, 생성 진행을 재생합니다. 실제 영상 화면 컴포넌트를 예시 데이터에 연결하며, 화면·단계·데이터 ID와 파일명에는 공개용 가명을 사용합니다. 일정, 계정, 결제, 영상 생성 관련 운영 API는 호출하지 않습니다.

이전·다음 단계, 메모, ‘이대로 구현’은 Polson의 원본 컴포넌트입니다. 체험용 메모와 승인은 현재 탭의 `sessionStorage`에 저장됩니다. 단일 출처에서도 영상 컴포넌트를 격리된 문서 안에서 실행합니다. 별도 실행 출처가 있다면 `NEXT_PUBLIC_UPSERVE_PREVIEW_ORIGIN`을 지정할 수 있습니다.

`npm run dev`와 `npm run build`는 공개용 캔버스 묶음만 검사하고 풉니다. `npm run verify:upserve-demo`는 파일 지문과 공개 파일의 구성, 노드 간 참조를 검증합니다. 캔버스를 갱신할 때는 `assets/previews/upserve-team.tar.gz`와 `src/lib/upserve-demo.json`을 함께 갱신합니다.

## Docker로 실행

```bash
# 이미지 빌드
docker build -t stella-dev-landing .

# 컨테이너 실행
docker run -p 3000:3000 stella-dev-landing

# 또는 docker-compose 사용
docker-compose up --build
```

## 연락처

문의사항이 있으시면 support@stella-dev.org로 연락주세요.

---

© 2025 스텔라데브. All rights reserved.
