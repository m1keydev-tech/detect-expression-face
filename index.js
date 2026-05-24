const video = document.getElementById("videoElm");
const cameraWrapper = document.querySelector(".camera-wrapper");

let detectionInterval = null;

const loadFaceAPI = async () => {
  await faceapi.nets.faceLandmark68Net.loadFromUri("./models");
  await faceapi.nets.faceRecognitionNet.loadFromUri("./models");
  await faceapi.nets.tinyFaceDetector.loadFromUri("./models");
  await faceapi.nets.faceExpressionNet.loadFromUri("./models");
};

const getCameraStream = async () => {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Trình duyệt không hỗ trợ camera.");
      return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });

    video.srcObject = stream;
  } catch (error) {
    console.error("Không mở được camera:", error);

    alert(`Không mở được camera.Lỗi: ${error.name} ${error.message}

Hãy kiểm tra quyền camera hoặc chạy bằng Live Server.`);
  }
};

video.addEventListener("playing", () => {
  const oldCanvas = document.querySelector("canvas");
  if (oldCanvas) oldCanvas.remove();

  if (detectionInterval) {
    clearInterval(detectionInterval);
  }

  const canvas = faceapi.createCanvasFromMedia(video);
  cameraWrapper.appendChild(canvas);

  const displaySize = {
    width: video.videoWidth,
    height: video.videoHeight,
  };

  faceapi.matchDimensions(canvas, displaySize);

  detectionInterval = setInterval(async () => {
    const detects = await faceapi
      .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceExpressions();

    const resizedDetects = faceapi.resizeResults(detects, displaySize);

    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);

    faceapi.draw.drawDetections(canvas, resizedDetects);
    faceapi.draw.drawFaceLandmarks(canvas, resizedDetects);
    faceapi.draw.drawFaceExpressions(canvas, resizedDetects);
  }, 300);
});

loadFaceAPI().then(getCameraStream);
