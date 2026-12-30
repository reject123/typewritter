

const p1 = 1100;
const p2 = 1880;
const bg1 = "top.png";
const bg2 = "joint.png";
const bg1h = 1100;
const bg2h = 1880;
const width = 1602;
export function placeViewPort(gui_left: number, gui_right: number){
    if(gui_left<p1){
        // 此时窗口的gui_left 一定位于 [0,p1)
        // 窗口的gui_right 一定位于(p1,p1+p2)
        // 则[gui_left,1100]用图片1的下面部分表示,对应窗口的[0,1100-gui_left]
        // [1100,gui_right]用图片2的上面部分表示[1100-gui_left,gui_right-gui_left]
       
        // 设置head
        console.log("less than p1");
        head.style.width = `${width}px`;
        head.style.height = `${p1-gui_left}px`;

        head.style.backgroundImage = `url(${bg1})`;
        head.style.backgroundSize = `${width}px ${bg1h}px`;
        head.style.backgroundPosition = `0px ${-gui_left}px`;


        // 设置body
        body.style.width = `${width}px`;
        body.style.height = `${gui_right-p1}px`;

        body.style.backgroundImage = `url(${bg2})`;
        body.style.backgroundSize = `${width}px ${bg2h}px`;
        body.style.backgroundPosition = `0px 0px`;
    }else{
        let k = Math.floor((gui_left - p1) / p2);
        let km = Math.floor((gui_left - p1) / p2);
        if(k==km){
            // 则此时[gui_left,gui_right]位于[p1+kp2,p1+(k+1)p2]之间
            let dist = gui_left -(p1+k*p2);
            // 把body隐藏,只设置head的图片
            body.style.display = "none";
            
            // 设置head
            head.style.width = `${width}px`;
            head.style.height = `${gui_right-gui_left}px`;
            head.style.backgroundImage = `url(${bg2})`;
            head.style.backgroundSize = `${width}px ${bg2h}px`;
            head.style.backgroundPosition = `0px ${-dist}px`;
        }else{
            // 测试窗口分为[gui_left,p1+k*p2]和[p1+k*p2,gui_right]
            // 前者用bg2的后半部分表示，后者用bg2的前半部分表示
            head.style.width = `${width}px`;
            head.style.height = `${p1+k*p2-gui_left}px`;
            head.style.backgroundImage = `url(${bg2})`;
            head.style.backgroundSize = `${width}px ${bg2h}px`;
            head.style.backgroundPosition = `0px ${-(p2-(p1+k*p2-gui_left))}px`;

            //
            body.style.width = `${width}px`;
            body.style.height = `${gui_right-p1-k*p2}px`;
            body.style.backgroundImage = `url(${bg2})`;
            body.style.backgroundSize = `${width}px ${bg2h}px`;
            body.style.backgroundPosition = `0px 0px`;
        }
    }
}