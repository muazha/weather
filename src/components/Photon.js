import FmdGoodIcon from '@mui/icons-material/FmdGood';


export default function Photon({ e, onClick }) {
    return (
        <div className='photon' onClick={() => onClick(e)} dir='ltr' style={{ display: "flex", paddingLeft: "15px", color: "white", alignItems: "center" }}>
            <FmdGoodIcon />
            <p style={{ margin: "0px" }}>{e.properties.name} - {e.properties.country}</p>
        </div>
    )
}