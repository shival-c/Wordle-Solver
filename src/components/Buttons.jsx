import Button from '@mui/material/Button';

export default function Buttons({ props }) {
    const {name, handleFunc} = props
    const thisColor = name === 'submit' ? 'success' : 'error'
    const thisVariant = name === 'submit' ? 'contained' : 'outlined'
    const style = {
        fontSize: '1.3rem'
    }

    return (
        <Button
        variant={thisVariant}
        color={thisColor}
        onClick={handleFunc}
        sx={style}
        >
        {name}
        </Button>
    );
}
