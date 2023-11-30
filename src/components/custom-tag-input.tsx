import { useState } from "react";

// tag input
import { TagInput } from 'evergreen-ui'

interface Props {
    selected: string[];
    setSelected: (value: string[]) => void;
    disabled: boolean;

}

const CustomTagInput: React.FC<Props> = ({ selected, setSelected, disabled }) => {
    const [isFocused, setIsFocused] = useState(false);
    return (
        <TagInput
        disabled={disabled}
        height={44}
        className="focus:border-bg-primary"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{ 
            boxShadow: 'none', 
            borderColor: isFocused ? 'var(--theme-primary)' : '#d1d5db',  
            borderRadius: '6px',
            transition: 'all 200ms ease-in-out'
        }}
        inputProps={{
            className: "focus:ring-0 focus:outline-none",
            style: {
                color: '#101828',
                fontFamily: 'inherit'
            }
          }}
        tagProps={{
            style: {
              height: '30px',
              fontSize: '0.875rem',
              backgroundColor: '#E4F0FA',
              borderColor: '#D5E1FD',
              color: '#101828',
              border: '1px solid var(--primary-100, #D5E1FD)',
              fontWeight: 500,
              fontFamily: 'inherit',
              marginRight: '0px',
            }
          }}
        values={selected}
        onChange={(values) => {
            setSelected(values)
        }}
        />
    )
}

export default CustomTagInput;