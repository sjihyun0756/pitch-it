import { FC } from 'react';

interface FeatureCardProps {
  icon: string;
  title: string;
  subtitle: string;
  features: string[];
}

const FeatureCard: FC<FeatureCardProps> = ({ icon, title, subtitle, features }) => {
  return (
    <div className="bg-my-white rounded-2xl p-8">
      <div className="flex justify-center mb-8">
        <div className="w-16 h-16 bg-watermelon/10 rounded-2xl flex items-center justify-center">
          <img src={icon} alt={title} className="max-w-10 max-h-10 object-contain" />
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-my-black text-center mb-2">
        {title}
      </h3>
      
      <p className="text-watermelon text-center mb-6 font-bold">
        {subtitle}
      </p>
      
      <ul className="space-y-3">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start">
            <span className="w-2 h-2 bg-my-light-grey rounded-full mt-2 mr-3 flex-shrink-0"></span>
            <span className="text-my-black font-bold leading-relaxed">{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FeatureCard;