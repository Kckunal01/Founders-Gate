export interface MemberSpotlight {
  id: string;
  name: string;
  designation: string;
  initials: string;
  imageSrc?: string;
}

export const FEATURED_MEMBERS: MemberSpotlight[] = [
  {
    id: "kunal-chaturvedi",
    name: "Kunal Chaturvedi",
    designation: "Founder",
    initials: "KC",
    imageSrc: "/images/people/member-01.png",
  },
  {
    id: "manit-bhatt",
    name: "Manit Bhatt",
    designation: "Founder",
    initials: "MB",
    imageSrc: "/images/people/member-02.png",
  },
];
