import React from "react";
import Link from "next/link";

type GameImageCardProps = {
  id: string;
  image: string;
  title: string;
  link: string;
};

const GameImageCard: React.FC<GameImageCardProps> = ({
  image,
  title,
  link,
}) => (
  <Link href={link} className="block">
    <div className="relative group cursor-pointer">
      <div className="aspect-square rounded-lg overflow-hidden bg-gray-800">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = "/images/placeholder-game.jpg";
          }}
        />
      </div>
      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 rounded-lg flex items-center justify-center">
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="bg-white text-black px-3 py-1 rounded-full text-sm font-bold">
            {title}
          </div>
        </div>
      </div>
    </div>
  </Link>
);

export default GameImageCard;
