import sys,subprocess as sp,os
K,OUTNAME=sys.argv[1],sys.argv[2]
def run(a): sp.run(a,check=True)
F=['-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-r','30']
# palace pieces, guest-list title patched with this venue's name (card visible 19.4-25.8 in the source)
run(['ffmpeg','-y','-loglevel','error','-ss','7.6','-t','24.7','-i','palace.mp4','-loop','1','-i',f'patch_{K}.png','-filter_complex',
 "[1]format=rgba,fade=t=in:st=11.8:d=0.22:alpha=1,fade=t=out:st=17.95:d=0.25:alpha=1[p];[0][p]overlay=0:0:shortest=1,format=yuv420p",'-an',*F,f'pa_{K}.mp4'])
run(['ffmpeg','-y','-loglevel','error','-ss','41.5','-t','14.1','-i','palace.mp4','-an',*F,f'pb_{K}.mp4'])
open(f'l_{K}.txt','w').write(''.join(f"file '{x}_{K}.mp4'\n" for x in ['intro','pa','scroll','pb','end']))
run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',f'l_{K}.txt','-c','copy',f'v_{K}.mp4'])
# audio: new intro over the same music bed, then the Palace mix from 7.6s on
run(['ffmpeg','-y','-loglevel','error','-i',f'i_{K}.wav','-ss','2','-t','7.6','-i','music.wav','-filter_complex',
 "[0]atempo=1.1,adelay=500|500,aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=7.6,loudnorm=I=-16:TP=-1.5,aresample=48000[vo];[1]aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=2,volume=0.17[mu];[vo]asplit[v1][v2];[mu][v2]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=450[md];[v1][md]amix=inputs=2:normalize=0,atrim=0:7.6,afade=t=out:st=7.42:d=0.18[o]",
 '-map','[o]','-ar','48000','-ac','2',f'ai_{K}.wav'])
run(['ffmpeg','-y','-loglevel','error','-ss','7.6','-i','palace.mp4','-vn','-af','afade=t=in:d=0.18','-ar','48000','-ac','2',f'ap_{K}.wav'])
run(['ffmpeg','-y','-loglevel','error','-i',f'ai_{K}.wav','-i',f'ap_{K}.wav','-filter_complex','[0][1]concat=n=2:v=0:a=1[a]','-map','[a]','-c:a','aac','-b:a','192k',f'a_{K}.m4a'])
tmp=OUTNAME.replace('.mp4','.part.mp4')
run(['ffmpeg','-y','-loglevel','error','-i',f'v_{K}.mp4','-i',f'a_{K}.m4a','-map','0:v','-map','1:a','-c','copy','-shortest','-movflags','+faststart',tmp])
os.replace(tmp,OUTNAME);print('ok',OUTNAME)
