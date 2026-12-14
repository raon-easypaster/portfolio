# 쉬운목사의 AI 작업실

이광복 목사(쉬운목사)의 AI 작업 포트폴리오입니다. 빌드 도구 없이 HTML·CSS·JS만으로 만들었고, GitHub Pages로 공개합니다.

- 사이트: https://raon-easypaster.github.io/portfolio/
- 내용은 모두 `data/projects.json` 한 파일에서 읽어 와 화면에 그립니다.

## 폴더 구성

```
index.html            첫 화면(대표작·전체 작업·AI 교육·일하는 방식·소개·연락)
assets/css/style.css  디자인(밝은·어두운 모드)
assets/js/app.js      projects.json 을 읽어 화면을 그리는 스크립트
assets/thumbs/        작업 썸네일(1200×750 WebP)
assets/img/           파비콘, 공유용 이미지(og.png)
data/projects.json    작업 목록
```

## 작업 하나 추가하기

1. `data/projects.json` 을 열고, 맨 끝 항목 뒤에 쉼표를 찍은 다음 아래 틀을 붙여 넣습니다.

   ```json
   {
     "id": "my-new-app",
     "title": "새 작업 이름",
     "category": "웹·앱",
     "featured": false,
     "status": "운영 중",
     "period": "2026",
     "summary": "이 작업이 무엇인지 한두 문장으로 씁니다.",
     "problem": "",
     "approach": "",
     "build": "기능 하나 / 기능 둘 / 기능 셋",
     "outcome": "",
     "lessons": "",
     "stack": ["HTML", "JavaScript"],
     "links": [
       { "label": "라이브 사이트", "url": "https://example.github.io/my-new-app/", "verified": true }
     ],
     "group": null,
     "thumbnail": "assets/thumbs/default-webapp.webp",
     "verified": true,
     "note": null
   }
   ```

2. 칸 설명
   - `id`: 영어 소문자와 하이픈만 씁니다. 상세 주소(`#/p/my-new-app`)가 됩니다. **비공개 저장소 이름은 쓰지 않습니다.**
   - `category`: `사역 자동화`, `웹·앱`, `AI 교육`, `출판`, `AI 운영체계` 중 하나입니다.
   - `status`: `운영 중`, `진행 중`, `완료` 중 하나입니다.
   - `featured`: `true` 면 첫 화면 대표작에 나옵니다(3~5개를 권합니다). 대표작은 `problem`(문제)·`approach`(설계)·`build`(구현)·`outcome`(성과)·`lessons`(다음에 고칠 점)를 채우면 상세 창에 그대로 나옵니다. 빈 칸은 화면에 보이지 않습니다.
   - `build`: ` / ` 로 나누면 상세 창에서 목록으로 보입니다.
   - `verified`: 근거(파일·저장소·공개 주소)를 확인하지 못했으면 `false` 로 둡니다. 화면에 **확인 필요** 배지가 붙습니다.
   - `group`: 묶음 앱이면 묶음 이름(예: `"라온 교회 올인원 구성 앱"`)을 적습니다.

3. 썸네일
   - 화면을 1200×750으로 찍어 WebP로 바꾼 뒤 `assets/thumbs/<id>.webp` 로 넣고 `thumbnail` 칸을 그 경로로 바꿉니다.
     ```bash
     cwebp -q 80 screenshot.png -o assets/thumbs/my-new-app.webp
     ```
   - 사진이 없으면 분야별 기본 그림을 씁니다: `default-ministry`, `default-webapp`, `default-education`, `default-publishing`, `default-ops` (`.webp`).

4. 숫자·성과는 실제로 확인한 것만 씁니다. 회계·재정 자료, 교인 개인정보, 키·토큰, 내부 서버 주소는 넣지 않습니다.

## 고친 뒤 미리 보기

```bash
python3 -m http.server 8000
```

터미널에 나오는 주소(포트 8000)를 브라우저로 엽니다. 파일을 그냥 더블클릭하면 projects.json 을 읽지 못합니다.

## 올리기 전 점검

```bash
grep -rniE "api[_-]?k[e]y|tok[e]n|secr[e]t|passw[o]rd|local[h]ost|127\.0\.0\.[1]|01[0]-" .
```

(낱말 속 대괄호는 이 README 자신이 검사에 걸리지 않게 하려는 것입니다.) 공개를 승인한 연락처 한 줄(index.html의 전화번호) 말고는 결과가 없어야 합니다. 그다음 커밋하고 푸시하면 GitHub Pages가 1~2분 안에 새 내용으로 바뀝니다.
