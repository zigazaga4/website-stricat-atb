import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const alt = 'AllTradeBot - Revolutionary AI-Powered Trading Platform';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #1a73e8 0%, #4285f4 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          color: 'white',
          position: 'relative',
        }}
      >
        {/* Background Pattern */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%)',
          }}
        />
        
        {/* Main Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            zIndex: 1,
            padding: '60px',
          }}
        >
          {/* Logo/Icon */}
          <div
            style={{
              fontSize: '80px',
              marginBottom: '30px',
            }}
          >
            ⚖️
          </div>
          
          {/* Main Title */}
          <h1
            style={{
              fontSize: '72px',
              fontWeight: 'bold',
              margin: '0 0 20px 0',
              lineHeight: '1.1',
              textShadow: '0 4px 8px rgba(0,0,0,0.3)',
            }}
          >
            AllTradeBot
          </h1>
          
          {/* Subtitle */}
          <p
            style={{
              fontSize: '32px',
              margin: '0 0 30px 0',
              opacity: 0.9,
              fontWeight: '300',
              lineHeight: '1.3',
              maxWidth: '800px',
            }}
          >
            Revolutionary AI-Powered Trading Platform
          </p>
          
          {/* Features */}
          <div
            style={{
              display: 'flex',
              gap: '40px',
              fontSize: '20px',
              opacity: 0.8,
              fontWeight: '400',
            }}
          >
            <span>🤖 AI Market Analysis</span>
            <span>📈 Trade Analysis</span>
            <span>⚡ Strategy Backtesting</span>
          </div>
        </div>
        
        {/* Bottom Badge */}
        <div
          style={{
            position: 'absolute',
            bottom: '40px',
            right: '40px',
            background: 'rgba(255,255,255,0.2)',
            padding: '12px 24px',
            borderRadius: '25px',
            fontSize: '18px',
            fontWeight: '500',
            backdropFilter: 'blur(10px)',
          }}
        >
          alltradebot.com
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
