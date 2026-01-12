document.addEventListener('DOMContentLoaded', function() {
    const videoElement = document.getElementById('video-feed');
    const detectionOverlay = document.getElementById('detection-overlay');
    const violenceCounter = document.getElementById('violence-counter');
    const processingStatus = document.getElementById('processing-status');
    const fileDropZone = document.getElementById('file-drop-zone');
    const fileInput = document.getElementById('file-input');
    const uploadForm = document.getElementById('upload-form');
    const webcamBtn = document.getElementById('webcam-btn');
    const uploadBtn = document.getElementById('upload-btn');
    const startDetectionBtn = document.getElementById('start-detection');
    const stopDetectionBtn = document.getElementById('stop-detection');

    let ws = null;
    let mediaStream = null;
    let isWebcam = true;
    let isDetecting = false;

    // Source selection handling
    webcamBtn.addEventListener('click', () => {
        isWebcam = true;
        webcamBtn.classList.add('active');
        uploadBtn.classList.remove('active');
        uploadForm.classList.add('d-none');
        initializeWebcam();
    });

    uploadBtn.addEventListener('click', () => {
        isWebcam = false;
        uploadBtn.classList.add('active');
        webcamBtn.classList.remove('active');
        uploadForm.classList.remove('d-none');
        stopWebcam();
    });

    // Start/Stop detection handling
    startDetectionBtn.addEventListener('click', () => {
        if (isWebcam) {
            startWebcamDetection();
        } else {
            const file = fileInput.files[0];
            if (file) {
                startVideoDetection(file);
            } else {
                showError('Please select a video file first');
            }
        }
    });

    stopDetectionBtn.addEventListener('click', () => {
        stopDetection();
    });

    // Webcam handling
    async function initializeWebcam() {
        try {
            const constraints = {
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };
            mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
            videoElement.srcObject = mediaStream;
            startDetectionBtn.disabled = false;
        } catch (error) {
            showError('Error accessing webcam: ' + error.message);
            console.error('Error accessing webcam:', error);
        }
    }

    function stopWebcam() {
        if (mediaStream) {
            mediaStream.getTracks().forEach(track => track.stop());
            mediaStream = null;
            videoElement.srcObject = null;
        }
        stopDetection();
    }

    function startWebcamDetection() {
        if (!mediaStream) {
            showError('Webcam not initialized');
            return;
        }

        isDetecting = true;
        startDetectionBtn.disabled = true;
        stopDetectionBtn.disabled = false;
        
        // Initialize WebSocket for webcam
        if (ws) {
            ws.close();
        }

        ws = new WebSocket(`ws://${window.location.host}/ws`);
        
        ws.onopen = function() {
            ws.send(JSON.stringify({
                type: 'webcam',
                action: 'start'
            }));
        };

        ws.onmessage = function(event) {
            const data = JSON.parse(event.data);
            updateDetectionUI(data);
        };

        ws.onerror = function(error) {
            showError('WebSocket error occurred');
            console.error('WebSocket error:', error);
            stopDetection();
        };

        ws.onclose = function() {
            console.log('WebSocket connection closed');
            if (isDetecting) {
                stopDetection();
            }
        };

        // Start sending frames
        sendWebcamFrames();
    }

    async function sendWebcamFrames() {
        if (!isDetecting || !ws || ws.readyState !== WebSocket.OPEN) {
            return;
        }

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;

        context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
        const frame = canvas.toDataURL('image/jpeg', 0.8);

        try {
            ws.send(JSON.stringify({
                type: 'webcam',
                frame: frame
            }));
        } catch (error) {
            console.error('Error sending frame:', error);
        }

        // Schedule next frame
        if (isDetecting) {
            requestAnimationFrame(sendWebcamFrames);
        }
    }

    function startVideoDetection(file) {
        const formData = new FormData();
        formData.append('file', file);

        // Update UI to show processing
        processingStatus.textContent = 'Processing...';
        processingStatus.classList.remove('d-none');
        startDetectionBtn.disabled = true;
        stopDetectionBtn.disabled = false;
        isDetecting = true;

        fetch('/upload', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                initializeVideoProcessing(data.video_path);
            } else {
                showError(data.message);
                stopDetection();
            }
        })
        .catch(error => {
            showError('Error uploading file');
            console.error('Error:', error);
            stopDetection();
        });
    }

    function stopDetection() {
        isDetecting = false;
        if (ws) {
            ws.close();
            ws = null;
        }
        startDetectionBtn.disabled = false;
        stopDetectionBtn.disabled = true;
        detectionOverlay.textContent = 'No Detection';
        detectionOverlay.className = 'detection-overlay detection-safe';
        violenceCounter.textContent = '0';
    }

    function initializeVideoProcessing(videoPath) {
        if (ws) {
            ws.close();
        }

        ws = new WebSocket(`ws://${window.location.host}/ws`);
        
        ws.onopen = function() {
            ws.send(JSON.stringify({
                type: 'video',
                video_path: videoPath
            }));
        };

        ws.onmessage = function(event) {
            const data = JSON.parse(event.data);
            updateDetectionUI(data);
        };

        ws.onerror = function(error) {
            showError('WebSocket error occurred');
            console.error('WebSocket error:', error);
            stopDetection();
        };

        ws.onclose = function() {
            console.log('WebSocket connection closed');
            if (isDetecting) {
                stopDetection();
            }
        };
    }

    function updateDetectionUI(data) {
        if (data.error) {
            showError(data.error);
            stopDetection();
            return;
        }

        // Update detection overlay
        if (data.detection) {
            detectionOverlay.textContent = data.detection;
            detectionOverlay.className = 'detection-overlay ' + 
                (data.detection === 'Violence' ? 'detection-danger' : 'detection-safe');
        }

        // Update statistics
        if (data.violence_counter !== undefined) {
            violenceCounter.textContent = data.violence_counter;
        }

        // Update video frame if provided
        if (data.frame && !isWebcam) {
            videoElement.src = 'data:image/jpeg;base64,' + data.frame;
        }

        // Update processing status
        if (data.status === 'completed') {
            processingStatus.textContent = 'Processing completed';
            setTimeout(() => {
                processingStatus.classList.add('d-none');
                stopDetection();
            }, 3000);
        }
    }

    // File drop zone functionality
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        fileDropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        fileDropZone.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        fileDropZone.addEventListener(eventName, unhighlight, false);
    });

    function highlight(e) {
        fileDropZone.classList.add('border-primary');
    }

    function unhighlight(e) {
        fileDropZone.classList.remove('border-primary');
    }

    fileDropZone.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            fileInput.files = files;
            startVideoDetection(files[0]);
        }
    }

    fileInput.addEventListener('change', function(e) {
        if (this.files.length > 0) {
            startVideoDetection(this.files[0]);
        }
    });

    function showError(message) {
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-danger alert-dismissible fade show';
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="close" data-dismiss="alert">
                <span>&times;</span>
            </button>
        `;
        document.querySelector('.main-container').prepend(alertDiv);
    }

    // Initialize webcam by default
    initializeWebcam();
});
