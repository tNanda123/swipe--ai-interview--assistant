// components/ResumeUpload.jsx
import React, { useRef, useState } from "react";
import { parseResume } from "../utils/resumeParser";
import styled, { keyframes, css } from "styled-components";

// Enhanced Animations
const fadeInUp = keyframes`
  from { 
    opacity: 0; 
    transform: translateY(30px) scale(0.95); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0) scale(1); 
  }
`;

const slideInLeft = keyframes`
  from { 
    transform: translateX(-50px) rotate(-5deg); 
    opacity: 0; 
  }
  to { 
    transform: translateX(0) rotate(0); 
    opacity: 1; 
  }
`;

const pulseGlow = keyframes`
  0% { 
    box-shadow: 0 0 20px rgba(102, 126, 234, 0.4);
    transform: scale(1);
  }
  50% { 
    box-shadow: 0 0 40px rgba(102, 126, 234, 0.8);
    transform: scale(1.02);
  }
  100% { 
    box-shadow: 0 0 20px rgba(102, 126, 234, 0.4);
    transform: scale(1);
  }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  33% { transform: translateY(-10px) rotate(3deg); }
  66% { transform: translateY(5px) rotate(-3deg); }
`;

const shimmer = keyframes`
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
`;

const progressFill = keyframes`
  0% { 
    transform: scaleX(0);
    opacity: 0.7;
  }
  50% {
    opacity: 1;
  }
  100% { 
    transform: scaleX(1);
    opacity: 0.7;
  }
`;

const bounceIn = keyframes`
  0% { 
    transform: scale(0.3) rotate(-180deg);
    opacity: 0;
  }
  50% { 
    transform: scale(1.1) rotate(5deg);
  }
  100% { 
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
`;

// Styled Components
const Container = styled.div`
  animation: ${fadeInUp} 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  max-width: 600px;
  margin: 0 auto;
  position: relative;
`;

const GlassCard = styled.div`
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 
    0 20px 40px rgba(0, 0, 0, 0.1),
    0 0 80px rgba(102, 126, 234, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  overflow: hidden;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #667eea, #764ba2, #f093fb);
    background-size: 200% 100%;
    animation: ${shimmer} 3s infinite linear;
  }
`;

const UploadArea = styled.div`
  padding: 4rem 3rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  overflow: hidden;

  ${(props) => {
    if (props.$isDragOver) {
      return css`
        background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
        border: 3px dashed #667eea;
        animation: ${pulseGlow} 1s ease-in-out;
      `;
    }
    if (props.$isLoading) {
      return css`
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.05) 0%, rgba(217, 119, 6, 0.05) 100%);
        border: 3px dashed #f59e0b;
        cursor: not-allowed;
      `;
    }
    if (props.$error) {
      return css`
        background: linear-gradient(135deg, rgba(239, 68, 68, 0.05) 0%, rgba(185, 28, 28, 0.05) 100%);
        border: 3px dashed #ef4444;
      `;
    }
    if (props.$success) {
      return css`
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(5, 150, 105, 0.05) 100%);
        border: 3px dashed #10b981;
      `;
    }
    return css`
      background: rgba(255, 255, 255, 0.5);
      border: 3px dashed #d1d5db;
    `;
  }}

  border-radius: 20px;
  margin: 2rem;

  &:hover {
    ${(props) => !props.$isLoading && !props.$success && css`
      transform: translateY(-5px);
      border-color: #667eea;
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.08) 0%, rgba(118, 75, 162, 0.08) 100%);
      box-shadow: 0 25px 50px rgba(102, 126, 234, 0.15);
    `}
  }
`;

const IconWrapper = styled.div`
  font-size: 5rem;
  margin-bottom: 2rem;
  animation: ${float} 6s ease-in-out infinite;
  position: relative;
  display: inline-block;

  ${(props) => {
    if (props.$isLoading) return css`animation: ${pulseGlow} 2s ease-in-out infinite;`;
    if (props.$error) return css`animation: ${bounceIn} 0.6s ease;`;
    if (props.$success) return css`animation: ${bounceIn} 0.6s ease;`;
  }}

  &::after {
    content: '✨';
    position: absolute;
    top: -10px;
    right: -10px;
    font-size: 1.5rem;
    animation: ${float} 3s ease-in-out infinite;
    animation-delay: 1s;
  }
`;

const Title = styled.h2`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 1rem;
  font-size: 2rem;
  font-weight: 700;
`;

const Description = styled.p`
  color: #6b7280;
  margin-bottom: 2rem;
  line-height: 1.7;
  font-size: 1.1rem;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
`;

const FileInput = styled.input`
  display: none;
`;

const MagicButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  background-size: 200% 200%;
  color: white;
  border: none;
  padding: 1rem 2.5rem;
  border-radius: 50px;
  font-weight: 600;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);

  &:hover {
    transform: translateY(-3px) scale(1.05);
    box-shadow: 0 15px 40px rgba(102, 126, 234, 0.4);
    background-position: 100% 100%;
  }

  &:active {
    transform: translateY(-1px) scale(1.02);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.5s;
  }

  &:hover::before {
    left: 100%;
  }
`;

const FormatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-top: 2rem;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
`;

const FormatCard = styled.div`
  background: rgba(102, 126, 234, 0.1);
  border: 2px solid rgba(102, 126, 234, 0.2);
  border-radius: 15px;
  padding: 1rem;
  text-align: center;
  transition: all 0.3s ease;
  animation: ${slideInLeft} 0.6s ease;

  &:hover {
    transform: translateY(-3px);
    border-color: #667eea;
    background: rgba(102, 126, 234, 0.15);
    box-shadow: 0 10px 25px rgba(102, 126, 234, 0.15);
  }

  &:nth-child(2) {
    animation-delay: 0.1s;
  }

  &:nth-child(3) {
    animation-delay: 0.2s;
  }
`;

const FilePreview = styled.div`
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
  border: 2px solid rgba(102, 126, 234, 0.2);
  border-radius: 20px;
  padding: 2rem;
  margin: 1rem 2rem 2rem;
  animation: ${fadeInUp} 0.6s ease;
`;

const FileHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
`;

const FileMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const FileIcon = styled.div`
  font-size: 2.5rem;
  animation: ${float} 4s ease-in-out infinite;
`;

const FileDetails = styled.div`
  text-align: left;
`;

const FileName = styled.h4`
  color: #1f2937;
  margin: 0 0 0.3rem 0;
  font-weight: 600;
`;

const FileSize = styled.span`
  color: #6b7280;
  font-size: 0.9rem;
`;

const ProgressContainer = styled.div`
  margin-top: 1.5rem;
`;

const ProgressInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const ProgressText = styled.span`
  color: #667eea;
  font-weight: 600;
  font-size: 0.9rem;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 10px;
  overflow: hidden;
  position: relative;
`;

const Progress = styled.div`
  height: 100%;
  background: linear-gradient(90deg, #667eea, #764ba2, #f093fb);
  background-size: 200% 100%;
  border-radius: 10px;
  width: ${props => props.$progress}%;
  transition: width 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  animation: ${shimmer} 2s infinite linear;
`;

const StatusMessage = styled.div`
  padding: 1.5rem;
  margin: 1rem 2rem;
  border-radius: 15px;
  display: flex;
  align-items: center;
  gap: 1rem;
  font-weight: 600;
  animation: ${fadeInUp} 0.5s ease;

  ${props => {
    if (props.$type === 'error') {
      return css`
        background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(185, 28, 28, 0.1) 100%);
        border: 2px solid rgba(239, 68, 68, 0.3);
        color: #dc2626;
      `;
    }
    if (props.$type === 'success') {
      return css`
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.1) 100%);
        border: 2px solid rgba(16, 185, 129, 0.3);
        color: #059669;
      `;
    }
  }}
`;

const Sparkle = styled.span`
  font-size: 1.2rem;
  animation: ${float} 3s ease-in-out infinite;
  animation-delay: ${props => props.$delay || '0s'};
`;

const ResumeUpload = ({ onParsed }) => {
  const fileRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [success, setSuccess] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelection(files[0]);
    }
  };

  const handleFileSelection = (file) => {
    if (!file) return;

    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ];

    if (!validTypes.includes(file.type)) {
      setError("Please upload a PDF or Word document (DOC/DOCX)");
      setSelectedFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB");
      setSelectedFile(null);
      return;
    }

    setError("");
    setSuccess(false);
    setSelectedFile(file);
    setUploadProgress(0);
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    handleFileSelection(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const parsed = await parseResume(selectedFile);

      clearInterval(progressInterval);
      setUploadProgress(100);

      setTimeout(() => {
        setSuccess(true);
        setIsLoading(false);
        onParsed(parsed);
      }, 500);
    } catch (err) {
      setError("Failed to parse resume. Please try again.");
      setIsLoading(false);
      setUploadProgress(0);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = () => {
    if (isLoading) return "⏳";
    if (error) return "❌";
    if (success) return "✅";
    if (selectedFile) return "📄";
    return "📁";
  };

  const getStatusText = () => {
    if (isLoading) return "AI is analyzing your resume...";
    if (error) return "Upload failed";
    if (success) return "Resume parsed successfully!";
    if (selectedFile) return "Ready to upload";
    return "Drag & drop your resume here";
  };

  return (
    <Container>
      <GlassCard>
        <UploadArea
          $isDragOver={isDragOver}
          $isLoading={isLoading}
          $error={error}
          $success={success}
          onClick={() => !isLoading && !success && fileRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <IconWrapper $isLoading={isLoading} $error={error} $success={success}>
            {getFileIcon()}
          </IconWrapper>
          
          <Title>Upload Your Resume</Title>
          
          <Description>
            Let our AI understand your background and create personalized interview questions 
            tailored to your experience and skills.
          </Description>

          <FileInput
            type="file"
            ref={fileRef}
            onChange={handleFile}
            accept=".pdf,.doc,.docx"
          />
          
          <MagicButton 
            onClick={(e) => {
              e.stopPropagation();
              if (!isLoading && !success) {
                fileRef.current?.click();
              }
            }}
            disabled={isLoading || success}
          >
            {isLoading ? (
              <>
                <Sparkle>✨</Sparkle> Analyzing...
              </>
            ) : success ? (
              <>
                <Sparkle>🎉</Sparkle> Complete!
              </>
            ) : (
              <>
                <Sparkle>🚀</Sparkle> Choose File
              </>
            )}
          </MagicButton>

          <FormatGrid>
            <FormatCard>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📄</div>
              <div style={{ fontWeight: '600', color: '#667eea' }}>PDF</div>
            </FormatCard>
            <FormatCard>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📝</div>
              <div style={{ fontWeight: '600', color: '#667eea' }}>DOC</div>
            </FormatCard>
            <FormatCard>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📝</div>
              <div style={{ fontWeight: '600', color: '#667eea' }}>DOCX</div>
            </FormatCard>
          </FormatGrid>
        </UploadArea>

        {selectedFile && !success && (
          <FilePreview>
            <FileHeader>
              <FileMeta>
                <FileIcon>📄</FileIcon>
                <FileDetails>
                  <FileName>{selectedFile.name}</FileName>
                  <FileSize>{formatFileSize(selectedFile.size)}</FileSize>
                </FileDetails>
              </FileMeta>
              {!isLoading && (
                <MagicButton onClick={handleUpload} style={{ padding: '0.8rem 1.5rem' }}>
                  <Sparkle>🔍</Sparkle> Start Analysis
                </MagicButton>
              )}
            </FileHeader>

            {isLoading && (
              <ProgressContainer>
                <ProgressInfo>
                  <ProgressText>AI Analysis in Progress...</ProgressText>
                  <ProgressText>{uploadProgress}%</ProgressText>
                </ProgressInfo>
                <ProgressBar>
                  <Progress $progress={uploadProgress} />
                </ProgressBar>
              </ProgressContainer>
            )}
          </FilePreview>
        )}

        {error && (
          <StatusMessage $type="error">
            <Sparkle>⚠️</Sparkle>
            {error}
          </StatusMessage>
        )}

        {success && (
          <StatusMessage $type="success">
            <Sparkle>✅</Sparkle>
            Resume analyzed successfully! Generating personalized interview questions...
          </StatusMessage>
        )}
      </GlassCard>
    </Container>
  );
};

export default ResumeUpload;