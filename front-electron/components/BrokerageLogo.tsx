import React from 'react';
import * as FeatherIcons from 'react-feather';
import './BrokerageLogo.css';

interface BrokerageLogoProps {
  institution?: string;
  accountName?: string;
  logoUrl?: string;
  size?: number;
  isDarkMode?: boolean;
}

// Map icon names to react-feather components
const iconMap: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  'trending-up': FeatherIcons.TrendingUp,
  'shield': FeatherIcons.Shield,
  'dollar-sign': FeatherIcons.DollarSign,
  'bar-chart-2': FeatherIcons.BarChart2,
  'activity': FeatherIcons.Activity,
  'zap': FeatherIcons.Zap,
  'globe': FeatherIcons.Globe,
  'anchor': FeatherIcons.Anchor,
  'circle': FeatherIcons.Circle,
  'droplet': FeatherIcons.Droplet,
  'hexagon': FeatherIcons.Hexagon,
  'sunrise': FeatherIcons.Sunrise,
  'compass': FeatherIcons.Compass,
  'pie-chart': FeatherIcons.PieChart,
  'briefcase': FeatherIcons.Briefcase,
};

export const BrokerageLogo: React.FC<BrokerageLogoProps> = ({
  institution,
  accountName,
  logoUrl,
  size = 32,
  isDarkMode = false,
}) => {
  const getBrokerageInfo = () => {
    const name = (institution || accountName || '').toLowerCase();

    if (name.includes('robinhood')) {
      return { icon: 'trending-up', color: '#00C805', label: 'Robinhood' };
    }
    if (name.includes('fidelity')) {
      return { icon: 'shield', color: '#00A758', label: 'Fidelity' };
    }
    if (name.includes('schwab') || name.includes('charles')) {
      return { icon: 'dollar-sign', color: '#00A0DF', label: 'Schwab' };
    }
    if (name.includes('td') || name.includes('ameritrade')) {
      return { icon: 'bar-chart-2', color: '#40A829', label: 'TD Ameritrade' };
    }
    if (name.includes('etrade') || name.includes('e-trade') || name.includes('e*trade')) {
      return { icon: 'activity', color: '#6633CC', label: 'E*TRADE' };
    }
    if (name.includes('webull')) {
      return { icon: 'zap', color: '#FFD000', label: 'Webull' };
    }
    if (name.includes('interactive') || name.includes('ibkr')) {
      return { icon: 'globe', color: '#DA1F26', label: 'IBKR' };
    }
    if (name.includes('vanguard')) {
      return { icon: 'anchor', color: '#C00000', label: 'Vanguard' };
    }
    if (name.includes('coinbase')) {
      return { icon: 'circle', color: '#0052FF', label: 'Coinbase' };
    }
    if (name.includes('kraken')) {
      return { icon: 'droplet', color: '#5741D9', label: 'Kraken' };
    }
    if (name.includes('binance')) {
      return { icon: 'hexagon', color: '#F3BA2F', label: 'Binance' };
    }
    if (name.includes('alpaca')) {
      return { icon: 'sunrise', color: '#FCDD0C', label: 'Alpaca' };
    }
    if (name.includes('questrade')) {
      return { icon: 'compass', color: '#E31837', label: 'Questrade' };
    }
    if (name.includes('wealthsimple')) {
      return { icon: 'pie-chart', color: '#4E40ED', label: 'Wealthsimple' };
    }

    return { icon: 'briefcase', color: '#667eea', label: institution || accountName || 'Brokerage' };
  };

  const { icon, color, label } = getBrokerageInfo();
  const IconComponent = iconMap[icon] || FeatherIcons.Briefcase;

  if (logoUrl) {
    return (
      <div className="brokerage-logo-container">
        <div
          className="brokerage-logo-image-container"
          style={{ width: size, height: size }}
        >
          <img
            src={logoUrl}
            alt={label}
            className="brokerage-logo-image"
            style={{ width: size, height: size, borderRadius: size / 8 }}
          />
        </div>
        <span
          className={`brokerage-logo-label ${isDarkMode ? 'brokerage-logo-label-dark' : ''}`}
          style={{ fontSize: size * 0.35 }}
        >
          {label}
        </span>
      </div>
    );
  }

  return (
    <div className="brokerage-logo-container">
      <div
        className="brokerage-logo-icon-container"
        style={{ backgroundColor: color, width: size, height: size, borderRadius: size / 2 }}
      >
        <IconComponent size={size * 0.5} color="#fff" />
      </div>
      <span
        className={`brokerage-logo-label ${isDarkMode ? 'brokerage-logo-label-dark' : ''}`}
        style={{ fontSize: size * 0.35 }}
      >
        {label}
      </span>
    </div>
  );
};
