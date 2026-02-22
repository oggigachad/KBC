import React from 'react';
import { FaTwitter, FaFacebook, FaWhatsapp, FaLinkedin, FaShare } from 'react-icons/fa';

const ShareScore = ({ score, level, isWinner, playerName }) => {
  const formatCurrency = (amount) => {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2)} Crore`;
    } else if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)} Lakh`;
    } else {
      return `₹${amount.toLocaleString('en-IN')}`;
    }
  };

  const shareText = isWinner
    ? `🏆 I just became a CROREPATI on KBC Quiz Game! Won ${formatCurrency(score)}! Can you beat my score? 🎮`
    : `🎯 I scored ${formatCurrency(score)} on KBC Quiz Game (Level ${level})! Think you can do better? 🎮`;

  const shareUrl = window.location.origin;
  const hashtags = 'KBC,QuizGame,KaunBanegaCrorepati,Gaming';

  const handleShare = (platform) => {
    let url = '';
    
    switch (platform) {
      case 'twitter':
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}&hashtags=${hashtags}`;
        break;
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
        break;
      case 'whatsapp':
        url = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;
        break;
      case 'linkedin':
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
        break;
      default:
        if (navigator.share) {
          navigator.share({
            title: 'KBC Quiz Game',
            text: shareText,
            url: shareUrl,
          }).catch(() => {});
        }
        return;
    }
    
    window.open(url, '_blank', 'width=600,height=400');
  };

  return (
    <div className="mt-6">
      <p className="text-white text-center mb-4 font-semibold">Share Your Score!</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={() => handleShare('twitter')}
          className="bg-blue-400 hover:bg-blue-500 text-white p-4 rounded-full transition-all transform hover:scale-110 shadow-lg"
          title="Share on Twitter"
        >
          <FaTwitter size={24} />
        </button>
        
        <button
          onClick={() => handleShare('facebook')}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full transition-all transform hover:scale-110 shadow-lg"
          title="Share on Facebook"
        >
          <FaFacebook size={24} />
        </button>
        
        <button
          onClick={() => handleShare('whatsapp')}
          className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-full transition-all transform hover:scale-110 shadow-lg"
          title="Share on WhatsApp"
        >
          <FaWhatsapp size={24} />
        </button>
        
        <button
          onClick={() => handleShare('linkedin')}
          className="bg-blue-700 hover:bg-blue-800 text-white p-4 rounded-full transition-all transform hover:scale-110 shadow-lg"
          title="Share on LinkedIn"
        >
          <FaLinkedin size={24} />
        </button>

        {navigator.share && (
          <button
            onClick={() => handleShare('native')}
            className="bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-full transition-all transform hover:scale-110 shadow-lg"
            title="Share"
          >
            <FaShare size={24} />
          </button>
        )}
      </div>
    </div>
  );
};

export default ShareScore;
