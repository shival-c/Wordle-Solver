import Button from '@mui/material/Button';

export default function Buttons({ props }) {
    const {name, handleFunc, guess} = props
    const thisColor = name === 'submit' ? 'success' : 'error'
    const thisVariant = name === 'submit' ? 'contained' : 'outlined'
    const style = {
        fontSize: '1.3rem'
    }
    const disable = guess !== undefined && guess.includes('') ? true : false

    const disabledStyle = {
        fontSize: '1.3rem',
        backgroundColor: '#333333',
        color: "rgba(255, 255, 255, 0.5)",
    }

    return (
        <Button
        variant={thisVariant}
        color={thisColor}
        onClick={disable ? undefined : handleFunc}
        style={disable ? disabledStyle : style}
        disabled={disable}
        >
        {name}
        </Button>
    );
}
