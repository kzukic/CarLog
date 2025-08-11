import { SERVICE_TYPES } from '@/models/ServiceType';

interface ServiceGuidelinesProps {
    onClose: () => void;
}

const ServiceGuidelines: React.FC<ServiceGuidelinesProps> = ({ onClose }) => {
    return (
        <div className="modal-overlay">
            <div className="modal-content guidelines-modal">
                <h2>Service Guidelines</h2>
                <div className="guidelines-list">
                    {SERVICE_TYPES.map((type) => (
                        <div key={type.displayName} className="guideline-item">
                            <h3>{type.displayName}</h3>
                            <p>Interval: {type.monthsInterval} months or {type.milesInterval} miles</p>
                            <pre>{type.guideline}</pre>
                        </div>
                    ))}
                </div>
                <button onClick={onClose}>Close</button>
            </div>
        </div>
    );
};

export default ServiceGuidelines;