import sys; from PIL import Image
n=sys.argv[2:]; w=960; im=Image.new('RGB',(w*2,540*((len(n)+1)//2)))
for i,f in enumerate(n): im.paste(Image.open(f+'.jpg').resize((w,540)),((i%2)*w,i//2*540))
im.save(sys.argv[1]+'.jpg',quality=88)
