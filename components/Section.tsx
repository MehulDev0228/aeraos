import React, { ReactNode } from 'react';
import Background from './Background';

interface SectionProps {
  children: ReactNode;
  color: string;
  className?: string;
  id?: string;
}

const Section: React.FC<SectionProps> = ({ children, color, className = "", id }) => {
  return (
    <section id={id} className={`relative w-screen h-screen snap-center flex flex-col items-center justify-center overflow-hidden ${className}`}>
      <Background color={color} />
      <div className="relative z-10 w-full h-full flex flex-col">
        {children}
      </div>
    </section>
  );
};

export default Section;