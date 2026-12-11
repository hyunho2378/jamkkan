// 화면 사진 속 글자 읽기(AI 글자 인식). tesseract.js 한국어 모델을 브라우저 안에서 돌린다. 사진은 밖으로 나가지 않는다.
let workerP = null
async function getWorker(onProgress) {
  if (!workerP) {
    workerP = import('tesseract.js').then(({ createWorker }) => createWorker(['kor', 'eng'], 1, {
      logger: (m) => { if (m.status === 'recognizing text') onProgressRef.fn?.(m.progress) }
    }))
  }
  onProgressRef.fn = onProgress
  return workerP
}
const onProgressRef = { fn: null }

export async function readImage(file, onProgress) {
  const worker = await getWorker(onProgress)
  const { data } = await worker.recognize(file)
  // 한글 글자 사이에 끼는 낱자 띄어쓰기를 줄이고 줄을 정리한다
  return String(data.text || '')
    .split('\n').map((l) => l.trim()).filter(Boolean).join('\n')
    .replace(/([가-힣]) (?=[가-힣] [가-힣])/g, '$1')
}
