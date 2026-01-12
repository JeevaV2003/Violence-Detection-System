# Violence Detection System

A real-time violence detection system using deep learning and computer vision to identify violent activities in video streams. The system provides multiple interfaces including web-based, desktop GUI, and supports various alert mechanisms.

## 🚀 Features

- **Real-time Violence Detection**: Uses a trained CNN model based on VGG16 architecture
- **Multiple Interfaces**: 
  - Web-based interface (Flask)
  - Desktop GUI (Tkinter)
- **Multi-channel Alerts**:
  - Email notifications with captured frames
  - Telegram bot alerts
  - Audio alerts using text-to-speech
- **Video Processing**: Supports multiple video formats (AVI, MP4, MOV, MKV)
- **Frame Analysis**: Processes video frames and provides real-time classification
- **Automatic Screenshot**: Captures and saves frames when violence is detected

## 🏗️ System Architecture

The system consists of several key components:

1. **Deep Learning Model**: VGG16-based CNN for binary classification (Violence/Non-Violence)
2. **Video Processing Engine**: OpenCV-based frame extraction and analysis
3. **Alert System**: Multi-channel notification system
4. **Web Interface**: Flask-based web application
5. **Desktop Interface**: Tkinter-based GUI application

## 📋 Requirements

### System Requirements
- Python 3.7+
- Webcam or video files for testing
- Internet connection (for email and Telegram alerts)

### Python Dependencies
```
flask==2.0.1
tensorflow==2.6.0
keras==2.6.0
numpy==1.19.5
opencv-python==4.5.3.56
pillow==9.5.0
pyttsx3==2.90
simple-websocket==0.10.0
gevent==21.8.0
gevent-websocket==0.10.1
werkzeug==2.0.1
h5py~=3.1.0
telepot
smtplib
```

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Violence-Detection-System
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Download or train the model**
   - The system expects a trained model file: `violence_detection_model_best.h5`
   - Use `trainingmodel.py` to train your own model with your dataset

4. **Configure alert settings**
   - Update email credentials in the configuration files
   - Set up Telegram bot token and channel ID for Telegram alerts

## 🚀 Usage

### Web Interface
1. **Start the Flask application**
   ```bash
   python app.py
   ```

2. **Access the web interface**
   - Open your browser and navigate to `http://localhost:5000`
   - Upload a video file using the web interface
   - View real-time analysis results

### Desktop GUI Interface
1. **Run the desktop application**
   ```bash
   python violence_detection.py
   # or
   python ui.py
   ```

2. **Use the GUI**
   - Click "Browse Video File" to select a video
   - Click "Detect" to start the analysis
   - Press 'q' to quit the video display

### Training Your Own Model
1. **Prepare your dataset**
   - Organize videos in `dataset/train/violence/` and `dataset/train/non violence/` folders
   - Ensure videos are in AVI format

2. **Train the model**
   ```bash
   python trainingmodel.py
   ```

## 📁 Project Structure

```
Violence-Detection-System/
├── app.py                          # Flask web application
├── violence_detection.py           # Main desktop GUI application
├── ui.py                          # Enhanced desktop GUI with Telegram
├── trainingmodel.py               # Model training script
├── requirements.txt               # Python dependencies
├── templates/                     # HTML templates for web interface
│   ├── index.html
│   ├── video.html
│   └── ...
├── static/                        # Static files (CSS, JS, images)
├── uploads/                       # Uploaded video files
├── dataset/                       # Training dataset
│   └── train/
│       ├── violence/
│       └── non violence/
└── violence_detection_model_best.h5  # Trained model file
```

## ⚙️ Configuration

### Configuration file
Create a file named `config.py` in the root directory and add your credentials:

```python
# Email Configuration
EMAIL_ADDRESS = "your-email@gmail.com"
EMAIL_PASSWORD = "your-app-password"
RECIPIENT_EMAIL = "recipient@gmail.com"

# Telegram Configuration
TELEGRAM_BOT_TOKEN = 'your-bot-token'
TELEGRAM_CHANNEL_ID = 'your-channel-id'
```

## 🔧 Model Details

- **Architecture**: VGG16-based Convolutional Neural Network
- **Input Size**: 224x224x3 (RGB images)
- **Output**: Binary classification (Violence: 0, Non-Violence: 1)
- **Training**: Transfer learning with frozen VGG16 layers
- **Preprocessing**: Frame resizing and normalization

## 🚨 Alert System

The system triggers alerts when violence is detected for 10 consecutive frames:

1. **Audio Alert**: Text-to-speech announcement
2. **Email Alert**: Sends captured frame via email
3. **Telegram Alert**: Sends message and image to Telegram channel
4. **Visual Alert**: On-screen text overlay
5. **Frame Capture**: Automatically saves screenshots with timestamps

## 🎯 Performance Considerations

- **Frame Rate**: Processes frames at configurable intervals
- **Cooldown Period**: 5-second cooldown between alerts to prevent spam
- **Memory Management**: Efficient frame processing to handle long videos
- **Real-time Processing**: Optimized for real-time video analysis

## 🐛 Troubleshooting

### Common Issues

1. **Model file not found**
   - Ensure `violence_detection_model_best.h5` is in the project directory
   - Train a new model using `trainingmodel.py`

2. **Email alerts not working**
   - Check email credentials and app passwords
   - Verify SMTP settings for your email provider

3. **Video format not supported**
   - Convert videos to supported formats (AVI, MP4, MOV, MKV)
   - Check OpenCV installation

4. **Telegram alerts failing**
   - Verify bot token and channel ID
   - Ensure bot has permission to send messages to the channel

## 📊 Dataset Requirements

For training your own model:
- Organize videos into `violence` and `non violence` folders
- Use diverse video samples for better accuracy
- Recommended: At least 100+ videos per class
- Video format: AVI files work best with the current implementation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Disclaimer

This system is designed for educational and research purposes. The accuracy of violence detection depends on the quality of training data and model performance. Always verify results and use appropriate human oversight in critical applications.

## 🔮 Future Enhancements

- [ ] Real-time webcam support
- [ ] Mobile app integration
- [ ] Cloud deployment options
- [ ] Advanced model architectures (LSTM, 3D CNN)
- [ ] Multi-camera support
- [ ] Database logging of incidents
- [ ] Web-based model training interface
- [ ] API endpoints for integration

## 📞 Support

For issues, questions, or contributions, please create an issue in the repository or contact the development team.