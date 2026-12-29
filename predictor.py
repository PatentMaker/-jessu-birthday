import json
import re
from pathlib import Path

# Configuration
MAX_CONTEXT = 5
MEMORY_FILE = Path(__file__).with_name("keyboard_memory.json")


# Load previously learned information
def load_memory():
    if MEMORY_FILE.exists():
        try:
            with open(MEMORY_FILE, "r") as file:
                return json.load(file)
        except (json.JSONDecodeError, OSError):
            print("Memory file could not be read. Starting fresh.")

    return {}


# Save learned information permanently
def save_memory(memory):
    with open(MEMORY_FILE, "w") as file:
        json.dump(memory, file, indent=4)


# Convert sentences into words
def tokenize(sentence):
    return re.findall(r"[a-zA-Z']+", sentence.lower())


# Teach the predictor a complete sentence
def train(memory, sentence):
    words = tokenize(sentence)

    if len(words) < 2:
        print("Please enter at least two words.")
        return

    for i in range(1, len(words)):

        next_word = words[i]

        # Learn different context lengths
        for size in range(1, min(MAX_CONTEXT, i) + 1):

            context = " ".join(words[i-size:i])

            if context not in memory:
                memory[context] = {}

            if next_word not in memory[context]:
                memory[context][next_word] = 0

            memory[context][next_word] += 1

    save_memory(memory)
    print("Successfully learned your sentence!")


# Predict the next word
def predict(memory, sentence):

    words = tokenize(sentence)

    if not words:
        print("Please enter a phrase.")
        return

    # Search from the longest context to the shortest
    for size in range(min(MAX_CONTEXT, len(words)), 0, -1):

        context = " ".join(words[-size:])

        if context in memory:

            predictions = memory[context]

            total = sum(predictions.values())

            ranked = sorted(
                predictions.items(),
                key=lambda item: item[1],
                reverse=True
            )

            print(f"\nLearning context: '{context}'")
            print("\nSuggested next words:")

            for word, count in ranked[:3]:

                probability = (count / total) * 100

                print(
                    f"  {word:<15} "
                    f"{probability:.1f}% "
                    f"({count} observations)"
                )

            # Learn from corrections
            actual = input(
                "\nWhat word actually came next? "
                "(Press Enter to skip): "
            )

            if actual.strip():
                learn_next_word(memory, sentence, actual)
                save_memory(memory)
                print("Your correction has been learned!")

            return

    print("I haven't learned this context yet.")
    print("Teach me some sentences first!")


# Learn a word after a particular phrase
def learn_next_word(memory, phrase, actual_word):

    words = tokenize(phrase)
    targets = tokenize(actual_word)

    if not words or not targets:
        return

    next_word = targets[0]

    for size in range(1, min(MAX_CONTEXT, len(words)) + 1):

        context = " ".join(words[-size:])

        if context not in memory:
            memory[context] = {}

        memory[context][next_word] = (
            memory[context].get(next_word, 0) + 1
        )


# Main program
def main():

    memory = load_memory()

    print("\n==============================")
    print("      MINIPREDICTOR")
    print("  Your Personal Word Learner")
    print("==============================")

    while True:

        print("\n1. Teach a sentence")
        print("2. Predict my next word")
        print("3. Exit")

        choice = input("\nChoose an option: ").strip()

        if choice == "1":

            sentence = input("\nType a sentence: ")
            train(memory, sentence)

        elif choice == "2":

            phrase = input("\nStart typing: ")
            predict(memory, phrase)

        elif choice == "3":

            print("\nLearning session completed.")
            break

        else:
            print("Invalid option. Try again.")


if __name__ == "__main__":
    main()