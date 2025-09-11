const startBtn=document.getElementById('startBtn');
const videoEl=document.getElementById('video');
const statusEl=document.getElementById('cameraStatus');

async function enableCamera(){
	try{
		statusEl.textContent='Requesting camera permission…';
		const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});
		videoEl.srcObject=stream;
		statusEl.textContent='Camera enabled.';
		startBtn.disabled=true;
	}catch(err){
		console.error(err);
		statusEl.textContent='Failed to access camera. Check permissions and HTTPS/localhost.';
	}
}

startBtn.addEventListener('click',enableCamera);

// Autoplay if already granted
(async()=>{
	try{
		const perms=await navigator.permissions.query({name:'camera'});
		if(perms.state==='granted'){
			await enableCamera();
		}
	}catch{ /* permissions API may not be available */ }
})();
