const ImageAura = ({ imageUrl }: { imageUrl: string }) => {
  return (
    <>
      <div
        className={`absolute inset-0 -z-40 w-full h-full bg-background/80`}
        style={{
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(6px)',
        }}
      ></div>
      <div
        className="absolute inset-0 -z-30 w-full h-full "
        style={{
          background:
            'radial-gradient(circle, transparent, transparent, var(--background))',
        }}
      ></div>
      <div
        className={`absolute -z-50 w-full h-full bg-center bg-cover bg-no-repeat`}
        style={{
          backgroundImage: `url(${imageUrl})`,
        }}
      ></div>
    </>
  );
};

export default ImageAura;
