import React from "react";

export default function Page() {
  return (
    <>
      <section className="my-28">
        <h1 className="text-4xl md:text-7xl font-bold text-center mt-12 mb-10 chrome-text">
          Hell naw!
        </h1>
        <div className="flex justify-center mx-5">
          <img
            className="rounded-xl"
            width={600}
            height={600}
            src="/dog.png"
            alt="heli naw!"
          />
        </div>
      </section>
    </>
  );
}
