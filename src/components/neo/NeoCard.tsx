import React from 'react';
import styles from './NeoCard.module.css';

interface NeoCardProps {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
}

const NeoCard: React.FC<NeoCardProps> = ({ children, className = '', style }) => {
    return (
        <div className={`${styles.card} ${className}`} style={style}>
            {/* Circuit Nodes */}
            <div className={`${styles.node} ${styles.nodeTL}`} />
            <div className={`${styles.node} ${styles.nodeTR}`} />
            <div className={`${styles.node} ${styles.nodeBL}`} />
            <div className={`${styles.node} ${styles.nodeBR}`} />

            {children}
        </div>
    );
};

export default NeoCard;
