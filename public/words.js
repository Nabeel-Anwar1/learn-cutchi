// The starter list. Keep each id the same once people have started recording: answers are saved against it.
// [id, English, hint]
export const GROUPS = [
  ['Greetings and manners', [
    ['hello', 'Hello', 'The greeting you use at home'], ['reply-hello', 'The reply to that greeting'], ['how-are-you', 'How are you?', 'To a friend or a child'], ['how-are-you-elder', 'How are you?', 'To an older person, with respect'],
    ['im-fine', "I'm fine"], ['thank-you', 'Thank you'], ['please', 'Please', 'If there is no exact word, say how you would ask politely'], ['sorry', 'Sorry'], ['yes', 'Yes'], ['no', 'No'], ['goodbye', 'Goodbye'], ['welcome', 'Welcome', 'When someone arrives at your home'],
  ]],
  ['Family', [
    ['mother', 'Mother'], ['father', 'Father'], ['brother', 'Brother'], ['sister', 'Sister'], ['son', 'Son'], ['daughter', 'Daughter'], ['husband', 'Husband'], ['wife', 'Wife'],
    ['grandmother-m', "Grandmother", "Your mother's mother"], ['grandmother-f', 'Grandmother', "Your father's mother"], ['grandfather-m', 'Grandfather', "Your mother's father"], ['grandfather-f', 'Grandfather', "Your father's father"], ['child', 'Child'], ['friend', 'Friend'],
  ]],
  ['At home', [
    ['house', 'House'], ['door', 'Door'], ['window', 'Window'], ['chair', 'Chair'], ['bed', 'Bed'], ['clothes', 'Clothes'], ['shoes', 'Shoes'], ['hat', 'Hat'], ['money', 'Money'], ['car', 'Car'],
  ]],
  ['In the kitchen', [
    ['pan', 'Cooking pot', 'Use the word your family says, even if it comes from Swahili'], ['plate', 'Plate'], ['spoon', 'Spoon'], ['knife', 'Knife'], ['cup', 'Cup'], ['water', 'Water'], ['tea', 'Tea'], ['milk', 'Milk'], ['bread', 'Bread or roti'], ['rice', 'Rice', 'Cooked, on your plate'],
    ['meat', 'Meat'], ['vegetables', 'Vegetables'], ['banana', 'Banana'], ['orange-fruit', 'Orange', 'The fruit'], ['salt', 'Salt'], ['sugar', 'Sugar'],
  ]],
  ['Everyday phrases', [
    ['come-here', 'Come here'], ['sit-down', 'Sit down'], ['lets-go', "Let's go"], ['wait', 'Wait'], ['hurry-up', 'Hurry up'], ['im-hungry', "I'm hungry"], ['im-tired', "I'm tired"], ['have-you-eaten', 'Have you eaten?'], ['food-is-ready', 'The food is ready'],
    ['i-want-water', 'I want water'], ['i-dont-know', "I don't know"], ['i-dont-understand', "I don't understand"], ['say-again', 'Say it again'], ['speak-slowly', 'Speak slowly'], ['its-good', "It's good"], ['well-done', 'Well done'], ['be-careful', 'Be careful'], ['good-night', 'Good night', 'Or what you say before bed'],
  ]],
  ['Questions', [
    ['what', 'What?'], ['who', 'Who?'], ['where', 'Where?'], ['when', 'When?'], ['why', 'Why?'], ['how-much', 'How much?', 'The price of something'], ['whats-your-name', "What's your name?"], ['my-name-is', 'My name is …', 'Use your own name'], ['where-are-you-going', 'Where are you going?'], ['whats-this', "What's this?"],
  ]],
  ['Numbers', [
    ['n1', 'One'], ['n2', 'Two'], ['n3', 'Three'], ['n4', 'Four'], ['n5', 'Five'], ['n6', 'Six'], ['n7', 'Seven'], ['n8', 'Eight'], ['n9', 'Nine'], ['n10', 'Ten'], ['n20', 'Twenty'], ['n100', 'One hundred'],
  ]],
  ['Time', [
    ['today', 'Today'], ['tomorrow', 'Tomorrow'], ['yesterday', 'Yesterday'], ['now', 'Now'], ['later', 'Later'], ['morning', 'Morning'], ['night', 'Night'],
  ]],
  ['Describing things', [
    ['big', 'Big'], ['small', 'Small'], ['hot', 'Hot'], ['cold', 'Cold'], ['clean', 'Clean'], ['dirty', 'Dirty'], ['new', 'New'], ['old', 'Old', 'An old thing, not a person'], ['beautiful', 'Beautiful'],
  ]],
]
export const WORDS = GROUPS.flatMap(([group, list]) => list.map(([id, en, hint = '']) => ({ id, en, hint, group })))
