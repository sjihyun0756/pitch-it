import { FC, ReactNode } from 'react';
import logoImage from '../../assets/images/logo_text.png';

interface SectionHeaderProps {
  title: ReactNode;
  text?: string;
  showLogo?: boolean;
}

const LandingSectionHeader: FC<SectionHeaderProps> = ({ 
  title, 
  text, 
  showLogo = true 
}) => {
  
  const renderLogo = () => (
    <div className="m-6">
      <img 
        src={logoImage} 
        alt="Pitch:It 로고" 
        className="mx-auto h-6"
      />
    </div>
  );

  const renderTitle = () => (
    <h2 className="text-5xl font-bold leading-tight">
      {title}
    </h2>
  );

  const renderText = () => (
    <p className="m-8 text-2xl font-bold">
      {text}
    </p>
  );

  return (
    <section>
      <div className="max-w-5xl mx-auto text-center">
        {showLogo && renderLogo()}
        {renderTitle()}
        {text && renderText()}
      </div>
    </section>
  );
};

export default LandingSectionHeader;