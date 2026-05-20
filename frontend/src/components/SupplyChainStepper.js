import React from 'react';
import { SUPPLY_CHAIN_STEPS, ownerToStepIndex } from '../utils/supplyChain';
import './SupplyChainStepper.css';

/**
 * Horizontal visual stepper: Manufacturer → Distributor → Retailer → Customer
 */
const SupplyChainStepper = ({ owner, compact }) => {
    const activeIdx = ownerToStepIndex(owner);

    return (
        <div className={`supply-stepper ${compact ? 'supply-stepper--compact' : ''}`} aria-label="Supply chain position">
            {SUPPLY_CHAIN_STEPS.map((step, idx) => {
                const reached = activeIdx >= 0 && idx <= activeIdx;
                const current = idx === activeIdx;
                const connectorDone = idx > 0 && activeIdx >= idx;

                return (
                    <React.Fragment key={step.role}>
                        {idx > 0 && (
                            <div
                                className={`supply-stepper__connector ${connectorDone ? 'supply-stepper__connector--done' : ''}`}
                                aria-hidden
                            />
                        )}
                        <div
                            className={`supply-stepper__node ${reached ? 'supply-stepper__node--done' : ''} ${current ? 'supply-stepper__node--current' : ''}`}
                        >
                            <span className="supply-stepper__dot">{idx + 1}</span>
                            <span className="supply-stepper__label">{step.label}</span>
                        </div>
                    </React.Fragment>
                );
            })}
        </div>
    );
};

export default SupplyChainStepper;
